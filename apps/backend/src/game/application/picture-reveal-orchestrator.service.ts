import { Injectable } from "@nestjs/common";
import {
  guessThePictureModeConfigSchema,
  type GuessThePictureAnswerKey,
  type GuessThePictureModeConfig,
  type UpdatePictureModeConfigPayload,
} from "@quiz-game/contracts";
import { GameSession } from "./game-session-registry.js";
import { NoActiveRoundError } from "./round-orchestrator.service.js";
import { BuzzerQueue } from "../domain/buzzer-queue.js";
import { QuestionStateMachine } from "../domain/question-state-machine.js";

const FIRST_QUESTION_INDEX = 0;
const INITIAL_REVEAL_PERCENT = 0;
const MAX_REVEAL_PERCENT = 100;

export interface PresentedPictureQuestionView {
  readonly roundId: string;
  readonly questionId: string;
  readonly imageUrl: string;
  readonly questionNumber: number;
  readonly totalQuestions: number;
  readonly modeConfig: GuessThePictureModeConfig;
}

/**
 * The "guess-the-picture" sibling of RoundOrchestratorService
 * (docs/c4/03-components-game-engine.md), kept as its own service rather
 * than widening RoundOrchestratorService's classic-quiz-typed methods —
 * see docs/04-game-modes-catalog.md's composition principle applied to
 * the backend. Buzzing in, resolving a buzz, and scoring are already
 * mode-agnostic (BuzzerQueue/QuestionStateMachine/ScoreBoard don't know
 * about answer shapes), so SessionGateway reuses those handlers
 * unchanged; only "what does presenting a question look like" differs
 * per mode.
 *
 * There's no demo-round fallback here (unlike classic-quiz) — a picture
 * round can only come from an uploaded quiz, since a stock demo image
 * would need bundling app assets this project doesn't have yet.
 */
@Injectable()
export class PictureRevealOrchestratorService {
  public startRound(session: GameSession): PresentedPictureQuestionView {
    const round = session.customQuiz?.rounds[session.currentRoundIndex];

    if (round === undefined) {
      throw new NoActiveRoundError();
    }

    session.activeRound = round;
    session.activeQuestionIndex = FIRST_QUESTION_INDEX;
    return this.beginActiveQuestion(session);
  }

  public hasNextQuestion(session: GameSession): boolean {
    if (session.activeRound === null) {
      return false;
    }

    return session.activeQuestionIndex + 1 < session.activeRound.questions.length;
  }

  public advanceToNextQuestion(session: GameSession): PresentedPictureQuestionView {
    if (session.activeRound === null) {
      throw new NoActiveRoundError();
    }

    session.activeQuestionIndex += 1;
    return this.beginActiveQuestion(session);
  }

  /** Bumps the moderator-driven reveal forward by the round's configured step, clamped to 100%. */
  public revealMore(session: GameSession): number {
    const modeConfig = this.modeConfigFor(session.activeRound?.modeConfig);
    session.pictureRevealPercent = Math.min(
      MAX_REVEAL_PERCENT,
      session.pictureRevealPercent + modeConfig.revealStepPercent,
    );

    return session.pictureRevealPercent;
  }

  /**
   * Applies a moderator's live reveal-settings change (moderator.updatePictureModeConfig)
   * to the round in progress — the picture-round sibling of
   * RoundOrchestratorService.updateModeConfig. Before switching away from
   * "timer" mode, freezes pictureRevealPercent at wherever the timer had
   * actually gotten to, so the image doesn't visually jump backward once
   * "moderator" mode starts reading that stored percent instead of
   * interpolating from the clock.
   */
  public updateModeConfig(
    session: GameSession,
    patch: UpdatePictureModeConfigPayload,
  ): GuessThePictureModeConfig {
    if (session.activeRound === null) {
      throw new NoActiveRoundError();
    }

    const currentConfig = this.modeConfigFor(session.activeRound.modeConfig);
    const wasPaused =
      currentConfig.revealMode === "timer" && session.pictureRevealStartEpochMs === null;
    session.pictureRevealPercent = this.currentRevealPercent(session);

    const nextConfig = guessThePictureModeConfigSchema.parse({ ...currentConfig, ...patch });
    session.activeRound = { ...session.activeRound, modeConfig: nextConfig };
    // A timer paused for an answer stays paused through a settings change.
    session.pictureRevealStartEpochMs =
      nextConfig.revealMode === "timer" && !wasPaused ? Date.now() : null;

    return nextConfig;
  }

  /**
   * How far the picture is revealed right now. In "timer" mode the
   * reveal is a base percent plus however long the clock has run since
   * the anchor; pausing folds the elapsed time into the base and drops
   * the anchor, which is what lets the reveal stop while someone answers
   * and carry on from the same point afterwards.
   */
  public currentRevealPercent(session: GameSession): number {
    const modeConfig = this.modeConfigFor(session.activeRound?.modeConfig);

    if (modeConfig.revealMode !== "timer" || session.pictureRevealStartEpochMs === null) {
      return session.pictureRevealPercent;
    }

    const elapsedMs = Date.now() - session.pictureRevealStartEpochMs;
    const elapsedPercent = (elapsedMs / modeConfig.revealDurationMs) * MAX_REVEAL_PERCENT;

    return Math.round(
      Math.min(MAX_REVEAL_PERCENT, Math.max(0, session.pictureRevealPercent + elapsedPercent)),
    );
  }

  /** Freezes a running timer reveal where it is. Returns whether anything changed. */
  public pauseTimerReveal(session: GameSession): boolean {
    if (!this.isTimerMode(session) || session.pictureRevealStartEpochMs === null) {
      return false;
    }

    session.pictureRevealPercent = this.currentRevealPercent(session);
    session.pictureRevealStartEpochMs = null;
    return true;
  }

  /** Starts a paused timer reveal again from where it stopped. Returns whether anything changed. */
  public resumeTimerReveal(session: GameSession): boolean {
    if (!this.isTimerMode(session) || session.pictureRevealStartEpochMs !== null) {
      return false;
    }

    session.pictureRevealStartEpochMs = Date.now();
    return true;
  }

  public isTimerMode(session: GameSession): boolean {
    return this.modeConfigFor(session.activeRound?.modeConfig).revealMode === "timer";
  }

  /** The expected answer to the picture on screen, for the moderator's eyes only. */
  public currentAnswerText(session: GameSession): string | null {
    const answerKey = session.activeQuestion?.answerKey as GuessThePictureAnswerKey | undefined;
    return answerKey?.answer ?? null;
  }

  /** Rebuilds the currently-presented picture question's view without mutating state — used to catch a rejoining client up. */
  public currentQuestionView(session: GameSession): PresentedPictureQuestionView | null {
    const question = session.activeQuestion;

    if (session.activeRound === null || question === null) {
      return null;
    }

    const answerKey = question.answerKey as GuessThePictureAnswerKey;

    return {
      roundId: session.activeRound.id,
      questionId: question.id,
      imageUrl: answerKey.imageUrl,
      questionNumber: session.activeQuestionIndex + 1,
      totalQuestions: session.activeRound.questions.length,
      modeConfig: this.modeConfigFor(session.activeRound.modeConfig),
    };
  }

  private beginActiveQuestion(session: GameSession): PresentedPictureQuestionView {
    const question = session.activeQuestion;

    if (session.activeRound === null || question === null) {
      throw new NoActiveRoundError();
    }

    session.buzzerQueue = new BuzzerQueue();
    session.currentQuestion = new QuestionStateMachine();
    session.currentQuestion.transitionTo("buzzInPhase");
    session.pictureRevealPercent = INITIAL_REVEAL_PERCENT;

    const answerKey = question.answerKey as GuessThePictureAnswerKey;

    return {
      roundId: session.activeRound.id,
      questionId: question.id,
      imageUrl: answerKey.imageUrl,
      questionNumber: session.activeQuestionIndex + 1,
      totalQuestions: session.activeRound.questions.length,
      modeConfig: this.modeConfigFor(session.activeRound.modeConfig),
    };
  }

  private modeConfigFor(rawModeConfig: unknown): GuessThePictureModeConfig {
    return guessThePictureModeConfigSchema.parse(rawModeConfig ?? {});
  }
}
