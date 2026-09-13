import { Injectable } from "@nestjs/common";
import {
  classicQuizModeConfigSchema,
  ERROR_CODES,
  type ClassicQuizModeConfig,
  type ErrorCode,
  type Question,
  type TimerSettingsPatch,
} from "@quiz-game/contracts";
import { GameSession } from "./game-session-registry.js";
import { BuzzerQueue } from "../domain/buzzer-queue.js";
import { QuestionStateMachine } from "../domain/question-state-machine.js";
import { createDemoRound } from "../domain/demo-round.js";

const FIRST_QUESTION_INDEX = 0;
const FIRST_ROUND_INDEX = 0;

export interface PresentedQuestionView {
  readonly roundId: string;
  readonly questionId: string;
  readonly prompt: string;
  readonly mediaUrl?: string;
  readonly options: ReadonlyArray<string>;
  readonly questionNumber: number;
  readonly totalQuestions: number;
  readonly modeConfig: ClassicQuizModeConfig;
}

export class NoActiveRoundError extends Error {
  public readonly code: ErrorCode = ERROR_CODES.NO_ACTIVE_QUESTION;

  public constructor() {
    super("This session has no active round — start the game first.");
  }
}

/**
 * The Round Orchestrator from docs/c4/03-components-game-engine.md: steers
 * a session through the questions in its active round. Plays the session's
 * uploaded quiz (docs/00-assumptions.md §3.7) when one was given at
 * creation; otherwise falls back to demo-round.ts, same as before quiz
 * upload existed.
 */
@Injectable()
export class RoundOrchestratorService {
  public startRound(session: GameSession): PresentedQuestionView {
    const round = session.customQuiz?.rounds[FIRST_ROUND_INDEX] ?? createDemoRound();

    session.activeRound =
      session.pendingModeConfig !== null
        ? { ...round, modeConfig: session.pendingModeConfig }
        : round;
    session.activeQuestionIndex = FIRST_QUESTION_INDEX;
    return this.beginActiveQuestion(session);
  }

  public hasNextQuestion(session: GameSession): boolean {
    if (session.activeRound === null) {
      return false;
    }

    return session.activeQuestionIndex + 1 < session.activeRound.questions.length;
  }

  public advanceToNextQuestion(session: GameSession): PresentedQuestionView {
    if (session.activeRound === null) {
      throw new NoActiveRoundError();
    }

    session.activeQuestionIndex += 1;
    return this.beginActiveQuestion(session);
  }

  /**
   * Merges a moderator's timer-settings change into the active round for
   * the rest of the session (the "all questions" scope from
   * docs/00-assumptions.md §3.5) — future questions read the updated
   * values. Also clears any one-off current-question override, since an
   * "all questions" edit supersedes it.
   */
  public updateModeConfig(session: GameSession, patch: TimerSettingsPatch): ClassicQuizModeConfig {
    if (session.activeRound === null) {
      throw new NoActiveRoundError();
    }

    const currentConfig = this.modeConfigFor(session.activeRound.modeConfig);
    const nextConfig = classicQuizModeConfigSchema.parse({ ...currentConfig, ...patch });
    session.activeRound = { ...session.activeRound, modeConfig: nextConfig };
    session.currentQuestionModeConfigOverride = null;

    return nextConfig;
  }

  /**
   * Applies a moderator's timer-settings change to only the question in
   * progress (docs/00-assumptions.md §3.5's "current question" scope) —
   * activeRound.modeConfig is left untouched, so the next question reverts
   * to it. Cleared automatically when the next question begins.
   */
  public updateCurrentQuestionModeConfig(
    session: GameSession,
    patch: TimerSettingsPatch,
  ): ClassicQuizModeConfig {
    if (session.activeRound === null) {
      throw new NoActiveRoundError();
    }

    const nextConfig = classicQuizModeConfigSchema.parse({
      ...this.effectiveModeConfig(session),
      ...patch,
    });
    session.currentQuestionModeConfigOverride = nextConfig;

    return nextConfig;
  }

  /**
   * Stages a timer-settings change made before the round has started
   * (docs/00-assumptions.md §3.5 — set them while still in the lobby),
   * applied once when startRound() picks the round to play.
   */
  public updatePendingModeConfig(
    session: GameSession,
    patch: TimerSettingsPatch,
  ): ClassicQuizModeConfig {
    const nextConfig = classicQuizModeConfigSchema.parse({
      ...this.modeConfigFor(session.pendingModeConfig),
      ...patch,
    });
    session.pendingModeConfig = nextConfig;

    return nextConfig;
  }

  /** The config actually governing the question in progress: a current-question override if one is set, else the round's own config. */
  public effectiveModeConfig(session: GameSession): ClassicQuizModeConfig {
    if (session.currentQuestionModeConfigOverride !== null) {
      return session.currentQuestionModeConfigOverride;
    }

    return this.modeConfigFor(session.activeRound?.modeConfig);
  }

  /** The timer settings a client should currently show — the round's in-progress config once started, or the staged pregame default before it has. */
  public currentTimerSettings(session: GameSession): ClassicQuizModeConfig {
    if (session.activeRound !== null) {
      return this.effectiveModeConfig(session);
    }

    return this.modeConfigFor(session.pendingModeConfig);
  }

  /**
   * Rebuilds the currently-presented question's public view without
   * mutating any state — used to catch a rejoining client up
   * (docs/00-assumptions.md §3.2's resilience requirement) without
   * restarting the buzzer queue or question state machine the way
   * startRound()/advanceToNextQuestion() do.
   */
  public currentQuestionView(session: GameSession): PresentedQuestionView | null {
    const question = session.activeQuestion;

    if (session.activeRound === null || question === null) {
      return null;
    }

    return {
      roundId: session.activeRound.id,
      questionId: question.id,
      prompt: question.prompt,
      ...(question.mediaUrl !== undefined ? { mediaUrl: question.mediaUrl } : {}),
      options: this.publicOptionsFor(question),
      questionNumber: session.activeQuestionIndex + 1,
      totalQuestions: session.activeRound.questions.length,
      modeConfig: this.effectiveModeConfig(session),
    };
  }

  private beginActiveQuestion(session: GameSession): PresentedQuestionView {
    const question = session.activeQuestion;

    if (session.activeRound === null || question === null) {
      throw new NoActiveRoundError();
    }

    session.buzzerQueue = new BuzzerQueue();
    session.currentQuestion = new QuestionStateMachine();
    session.currentQuestion.transitionTo("buzzInPhase");
    session.currentQuestionModeConfigOverride = null;

    return {
      roundId: session.activeRound.id,
      questionId: question.id,
      prompt: question.prompt,
      ...(question.mediaUrl !== undefined ? { mediaUrl: question.mediaUrl } : {}),
      options: this.publicOptionsFor(question),
      questionNumber: session.activeQuestionIndex + 1,
      totalQuestions: session.activeRound.questions.length,
      modeConfig: this.modeConfigFor(session.activeRound.modeConfig),
    };
  }

  private publicOptionsFor(question: Question): ReadonlyArray<string> {
    const answerKey = question.answerKey as { options?: ReadonlyArray<string> };
    return answerKey.options ?? [];
  }

  private modeConfigFor(rawModeConfig: unknown): ClassicQuizModeConfig {
    return classicQuizModeConfigSchema.parse(rawModeConfig ?? {});
  }
}
