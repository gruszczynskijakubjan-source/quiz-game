import { Injectable } from "@nestjs/common";
import {
  MAX_FAMILIADA_STRIKES,
  familiadaModeConfigSchema,
  type FamiliadaAnswerKey,
  type FamiliadaBoardSlot,
  type FamiliadaModeConfig,
} from "@quiz-game/contracts";
import { GameSession } from "./game-session-registry.js";
import { NoActiveRoundError } from "./round-orchestrator.service.js";
import { BuzzerQueue } from "../domain/buzzer-queue.js";
import { QuestionStateMachine } from "../domain/question-state-machine.js";

const FIRST_QUESTION_INDEX = 0;
const NO_STRIKES = 0;

export interface PresentedFamiliadaQuestionView {
  readonly roundId: string;
  readonly questionId: string;
  readonly prompt: string;
  readonly answerCount: number;
  readonly questionNumber: number;
  readonly totalQuestions: number;
  readonly modeConfig: FamiliadaModeConfig;
}

export interface FamiliadaBoardState {
  readonly revealedAnswers: ReadonlyArray<FamiliadaBoardSlot>;
  readonly strikes: number;
  readonly controllingPlayerId: string | null;
  readonly isStealPhase: boolean;
}

export class FamiliadaAnswerAlreadyRevealedError extends Error {
  public constructor() {
    super("That answer has already been revealed.");
  }
}

export class InvalidFamiliadaAnswerIndexError extends Error {
  public constructor(answerIndex: number) {
    super(`Answer index ${answerIndex} is out of bounds for this question's board.`);
  }
}

/**
 * The "familiada" sibling of RoundOrchestratorService/PictureRevealOrchestratorService
 * (docs/c4/03-components-game-engine.md's composition principle) — owns the
 * Family Feud board mechanics (reveal, strike, control, steal), but never
 * touches ScoreBoard itself: every other orchestrator leaves scoring to
 * SessionGateway (see resolveBuzz's session.scoreBoard.addSystemPoints
 * call), and this one follows the same split — it reports *how many points
 * a resolution is worth*, the gateway is what actually awards them and
 * broadcasts playerScoreUpdated.
 *
 * Points aren't awarded per-reveal — only once per question, either when
 * the whole board is revealed without three strikes (awarded to whoever
 * has control) or when a steal attempt resolves (awarded to the stealer if
 * they guessed right, back to the controller if they didn't). This avoids
 * needing to claw back points already awarded mid-question if a steal
 * later takes the pot.
 */
@Injectable()
export class FamiliadaOrchestratorService {
  public startRound(session: GameSession): PresentedFamiliadaQuestionView {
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

  public advanceToNextQuestion(session: GameSession): PresentedFamiliadaQuestionView {
    if (session.activeRound === null) {
      throw new NoActiveRoundError();
    }

    session.activeQuestionIndex += 1;
    return this.beginActiveQuestion(session);
  }

  public currentQuestionView(session: GameSession): PresentedFamiliadaQuestionView | null {
    const question = session.activeQuestion;

    if (session.activeRound === null || question === null) {
      return null;
    }

    const answerKey = this.answerKeyFor(question.answerKey);

    return {
      roundId: session.activeRound.id,
      questionId: question.id,
      prompt: question.prompt,
      answerCount: answerKey.answers.length,
      questionNumber: session.activeQuestionIndex + 1,
      totalQuestions: session.activeRound.questions.length,
      modeConfig: this.modeConfigFor(session.activeRound.modeConfig),
    };
  }

  public boardState(session: GameSession): FamiliadaBoardState {
    const answerKey = this.answerKeyFor(session.activeQuestion?.answerKey);

    return {
      revealedAnswers: session.familiadaRevealedAnswerIndices.map((index) =>
        this.slotFor(answerKey, index),
      ),
      strikes: session.familiadaStrikes,
      controllingPlayerId: session.familiadaControllingPlayerId,
      isStealPhase: session.familiadaIsStealPhase,
    };
  }

  /** The current running total of every slot revealed so far — what a correct steal wins, or what the controlling team keeps once the board is fully revealed. */
  public potPoints(session: GameSession): number {
    return this.boardState(session).revealedAnswers.reduce((sum, slot) => sum + slot.points, 0);
  }

  /**
   * Every slot on the board, revealed or not — for the moderator's eyes
   * only, since they have to judge a player's spoken answer against the
   * full board rather than guessing from the bare number a player sees.
   */
  public fullAnswerKey(session: GameSession): ReadonlyArray<FamiliadaBoardSlot> {
    const answerKey = this.answerKeyFor(session.activeQuestion?.answerKey);
    return answerKey.answers.map((_unused, index) => this.slotFor(answerKey, index));
  }

  /**
   * Judges the player who won the initial buzz-in. A correct guess reveals
   * that slot and hands them control (no points awarded yet — see class
   * doc); a wrong guess reopens the buzzer for everyone else without
   * charging a strike, since strikes only count against a team already in
   * control.
   */
  public resolveInitialBuzz(
    session: GameSession,
    playerId: string,
    answerIndex: number | null,
  ): { readonly correct: boolean } {
    if (answerIndex === null) {
      return { correct: false };
    }

    this.revealAnswer(session, answerIndex);
    session.familiadaControllingPlayerId = playerId;

    return { correct: true };
  }

  /** Reveals another slot for the team already in control. */
  public revealAnswerAt(session: GameSession, answerIndex: number): { allRevealed: boolean } {
    this.revealAnswer(session, answerIndex);
    return { allRevealed: this.allRevealed(session) };
  }

  /** Records a wrong guess from the controlling team; the third one opens the steal phase. */
  public strike(session: GameSession): { readonly strikes: number; readonly stealOpened: boolean } {
    session.familiadaStrikes = Math.min(MAX_FAMILIADA_STRIKES, session.familiadaStrikes + 1);
    const stealOpened = session.familiadaStrikes >= MAX_FAMILIADA_STRIKES;
    session.familiadaIsStealPhase = stealOpened;

    return { strikes: session.familiadaStrikes, stealOpened };
  }

  /** Judges the other team's single steal attempt — resolves the question's scoring either way. */
  public resolveSteal(
    session: GameSession,
    answerIndex: number | null,
  ): { readonly correct: boolean } {
    if (answerIndex === null || session.familiadaRevealedAnswerIndices.includes(answerIndex)) {
      return { correct: false };
    }

    this.revealAnswer(session, answerIndex);
    return { correct: true };
  }

  private revealAnswer(session: GameSession, answerIndex: number): void {
    if (session.activeRound === null) {
      throw new NoActiveRoundError();
    }

    if (session.familiadaRevealedAnswerIndices.includes(answerIndex)) {
      throw new FamiliadaAnswerAlreadyRevealedError();
    }

    const answerKey = this.answerKeyFor(session.activeQuestion?.answerKey);
    this.slotFor(answerKey, answerIndex);
    session.familiadaRevealedAnswerIndices = [
      ...session.familiadaRevealedAnswerIndices,
      answerIndex,
    ];
  }

  private allRevealed(session: GameSession): boolean {
    const answerKey = this.answerKeyFor(session.activeQuestion?.answerKey);
    return session.familiadaRevealedAnswerIndices.length >= answerKey.answers.length;
  }

  private beginActiveQuestion(session: GameSession): PresentedFamiliadaQuestionView {
    const question = session.activeQuestion;

    if (session.activeRound === null || question === null) {
      throw new NoActiveRoundError();
    }

    session.buzzerQueue = new BuzzerQueue();
    session.currentQuestion = new QuestionStateMachine();
    session.currentQuestion.transitionTo("buzzInPhase");
    session.familiadaRevealedAnswerIndices = [];
    session.familiadaStrikes = NO_STRIKES;
    session.familiadaControllingPlayerId = null;
    session.familiadaIsStealPhase = false;

    const answerKey = this.answerKeyFor(question.answerKey);

    return {
      roundId: session.activeRound.id,
      questionId: question.id,
      prompt: question.prompt,
      answerCount: answerKey.answers.length,
      questionNumber: session.activeQuestionIndex + 1,
      totalQuestions: session.activeRound.questions.length,
      modeConfig: this.modeConfigFor(session.activeRound.modeConfig),
    };
  }

  private answerKeyFor(rawAnswerKey: unknown): FamiliadaAnswerKey {
    return rawAnswerKey as FamiliadaAnswerKey;
  }

  private slotFor(answerKey: FamiliadaAnswerKey, index: number): FamiliadaBoardSlot {
    const answer = answerKey.answers[index];

    if (answer === undefined) {
      throw new InvalidFamiliadaAnswerIndexError(index);
    }

    return { index, text: answer.text, points: answer.points };
  }

  private modeConfigFor(rawModeConfig: unknown): FamiliadaModeConfig {
    return familiadaModeConfigSchema.parse(rawModeConfig ?? {});
  }
}
