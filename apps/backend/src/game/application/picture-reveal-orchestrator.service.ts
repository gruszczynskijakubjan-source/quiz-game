import { Injectable } from "@nestjs/common";
import {
  guessThePictureModeConfigSchema,
  type GuessThePictureAnswerKey,
  type GuessThePictureModeConfig,
} from "@quiz-game/contracts";
import { GameSession } from "./game-session-registry.js";
import { NoActiveRoundError } from "./round-orchestrator.service.js";
import { BuzzerQueue } from "../domain/buzzer-queue.js";
import { QuestionStateMachine } from "../domain/question-state-machine.js";

const FIRST_QUESTION_INDEX = 0;
const FIRST_ROUND_INDEX = 0;
const INITIAL_REVEAL_PERCENT = 0;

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
    const round = session.customQuiz?.rounds[FIRST_ROUND_INDEX];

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
    const MAX_PERCENT = 100;
    session.pictureRevealPercent = Math.min(
      MAX_PERCENT,
      session.pictureRevealPercent + modeConfig.revealStepPercent,
    );

    return session.pictureRevealPercent;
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
