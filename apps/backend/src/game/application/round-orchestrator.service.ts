import { Injectable } from "@nestjs/common";
import {
  classicQuizModeConfigSchema,
  ERROR_CODES,
  type ClassicQuizModeConfig,
  type ErrorCode,
  type Question,
  type UpdateTimerSettingsPayload,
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
    session.activeRound = session.customQuiz?.rounds[FIRST_ROUND_INDEX] ?? createDemoRound();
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
   * Merges a moderator's live timer-settings change (docs/00-assumptions.md
   * §3.5) into the active round for the rest of the session — future
   * questions read the updated values; an already-scheduled timer for the
   * current question is left running (see docs/00-assumptions.md §3.5's
   * scope note in the gap-audit doc for why that's an accepted simplification).
   */
  public updateModeConfig(
    session: GameSession,
    partialConfig: UpdateTimerSettingsPayload,
  ): ClassicQuizModeConfig {
    if (session.activeRound === null) {
      throw new NoActiveRoundError();
    }

    const currentConfig = this.modeConfigFor(session.activeRound.modeConfig);
    const nextConfig = classicQuizModeConfigSchema.parse({ ...currentConfig, ...partialConfig });
    session.activeRound = { ...session.activeRound, modeConfig: nextConfig };

    return nextConfig;
  }

  private beginActiveQuestion(session: GameSession): PresentedQuestionView {
    const question = session.activeQuestion;

    if (session.activeRound === null || question === null) {
      throw new NoActiveRoundError();
    }

    session.buzzerQueue = new BuzzerQueue();
    session.currentQuestion = new QuestionStateMachine();
    session.currentQuestion.transitionTo("buzzInPhase");

    return {
      roundId: session.activeRound.id,
      questionId: question.id,
      prompt: question.prompt,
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
