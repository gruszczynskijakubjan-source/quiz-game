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
  readonly controllingTeamId: string | null;
  readonly currentAnswererPlayerId: string | null;
  readonly faceoffTeamId: string | null;
  readonly faceoffLeadingAnswerIndex: number | null;
  readonly faceoffAttemptedPlayerIds: ReadonlyArray<string>;
  readonly stealTeamId: string | null;
  readonly isOpponentConferring: boolean;
  readonly isResolved: boolean;
  readonly stealOutcome: "won" | "missed" | null;
  readonly wrongAnswerCount: number;
}

/**
 * How many strikes against the team in control buys the other side its
 * moment to confer. It is deliberately one short of MAX_FAMILIADA_STRIKES:
 * the point is that they get to prepare *before* the steal is theirs.
 */
const STRIKES_BEFORE_OPPONENT_CONFERS = MAX_FAMILIADA_STRIKES - 1;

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
      controllingTeamId: session.familiadaControllingTeamId,
      currentAnswererPlayerId: session.familiadaCurrentAnswererPlayerId,
      faceoffTeamId: session.familiadaFaceoffTeamId,
      faceoffLeadingAnswerIndex: session.familiadaFaceoffLeader?.answerIndex ?? null,
      faceoffAttemptedPlayerIds: session.familiadaFaceoffAttemptedPlayerIds,
      stealTeamId: session.familiadaStealTeamId,
      isOpponentConferring:
        session.familiadaStrikes === STRIKES_BEFORE_OPPONENT_CONFERS &&
        !session.familiadaIsStealPhase &&
        !session.familiadaPotAwarded,
      isResolved: session.familiadaPotAwarded,
      stealOutcome: session.familiadaStealOutcome,
      wrongAnswerCount: session.familiadaWrongAnswerCount,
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
   * Judges one face-off attempt.
   *
   * The buzz-in only decides who speaks first; from then on a miss passes
   * the question across to the other side rather than reopening the
   * buzzer, alternating until somebody lands one. Each side goes round its
   * own members in turn and starts again once everyone has spoken, so a
   * team of any size can keep the duel going for as long as it takes. A
   * miss costs no strike — strikes only count against a team that already
   * has the board.
   *
   * Landing one is not always enough to win the face-off. The top answer
   * wins it outright; any other answer on the board gives the other side
   * one reply, and they take the question only with an answer worth more.
   * A miss or a smaller answer leaves it with the side that answered first.
   *
   * `chainExhausted` is only ever true when the side the question passes
   * to has nobody on it at all.
   */
  public resolveFaceoffAttempt(
    session: GameSession,
    playerId: string,
    answerIndex: number | null,
  ): { readonly correct: boolean; readonly chainExhausted: boolean } {
    session.familiadaFaceoffAttemptedPlayerIds = [
      ...session.familiadaFaceoffAttemptedPlayerIds,
      playerId,
    ];

    const leader = session.familiadaFaceoffLeader;

    if (leader !== null) {
      return this.resolveReplyToLeader(session, leader, playerId, answerIndex);
    }

    if (answerIndex === null) {
      session.familiadaWrongAnswerCount += 1;
      const passedToTeamId = this.otherTeamId(session, this.teamIdOf(session, playerId));
      session.familiadaFaceoffTeamId = passedToTeamId;
      session.familiadaCurrentAnswererPlayerId = this.nextFaceoffCandidate(session, passedToTeamId);

      return {
        correct: false,
        chainExhausted: session.familiadaCurrentAnswererPlayerId === null,
      };
    }

    this.revealAnswer(session, answerIndex);

    const ownTeamId = this.teamIdOf(session, playerId);
    const replyingTeamId = this.otherTeamId(session, ownTeamId);
    const replyingPlayerId =
      this.isTopAnswer(session, answerIndex) ||
      ownTeamId === null ||
      replyingTeamId === null ||
      replyingTeamId === ownTeamId
        ? null
        : this.nextFaceoffCandidate(session, replyingTeamId);

    if (replyingPlayerId === null) {
      this.giveControl(session, playerId);
      return { correct: true, chainExhausted: false };
    }

    session.familiadaFaceoffLeader = { playerId, answerIndex };
    session.familiadaFaceoffTeamId = replyingTeamId;
    session.familiadaCurrentAnswererPlayerId = replyingPlayerId;

    return { correct: true, chainExhausted: false };
  }

  /**
   * The other side's one reply to an answer that was not the top one. Only
   * an answer worth more takes the question from the side that answered
   * first; a miss, or anything worth the same or less, leaves it with them.
   */
  private resolveReplyToLeader(
    session: GameSession,
    leader: { readonly playerId: string; readonly answerIndex: number },
    playerId: string,
    answerIndex: number | null,
  ): { readonly correct: boolean; readonly chainExhausted: boolean } {
    if (answerIndex === null) {
      session.familiadaWrongAnswerCount += 1;
      this.giveControl(session, leader.playerId);
      return { correct: false, chainExhausted: false };
    }

    this.revealAnswer(session, answerIndex);
    const beatsLeader =
      this.pointsAt(session, answerIndex) > this.pointsAt(session, leader.answerIndex);
    this.giveControl(session, beatsLeader ? playerId : leader.playerId);

    return { correct: true, chainExhausted: false };
  }

  /** Hands the board to the player's team; their next member in rotation answers first. */
  private giveControl(session: GameSession, playerId: string): void {
    const controllingTeamId = this.teamIdOf(session, playerId);
    session.familiadaControllingPlayerId = playerId;
    session.familiadaControllingTeamId = controllingTeamId;
    session.familiadaFaceoffTeamId = null;
    session.familiadaFaceoffLeader = null;
    session.familiadaCurrentAnswererPlayerId = this.nextTeamMemberAfter(
      session,
      controllingTeamId,
      playerId,
    );
  }

  private pointsAt(session: GameSession, answerIndex: number): number {
    const answerKey = this.answerKeyFor(session.activeQuestion?.answerKey);
    return this.slotFor(answerKey, answerIndex).points;
  }

  /** Whether nothing on the board is worth more — the slots are ranked by convention, but not by any check, so this compares points rather than trusting index 0. */
  private isTopAnswer(session: GameSession, answerIndex: number): boolean {
    const answerKey = this.answerKeyFor(session.activeQuestion?.answerKey);
    const topPoints = Math.max(...answerKey.answers.map((answer) => answer.points));
    return this.pointsAt(session, answerIndex) >= topPoints;
  }

  /** Reveals another slot for the team in control and passes the turn to its next member. */
  public revealAnswerAt(session: GameSession, answerIndex: number): { allRevealed: boolean } {
    this.revealAnswer(session, answerIndex);
    this.passTurnWithinControllingTeam(session);

    return { allRevealed: this.allRevealed(session) };
  }

  /**
   * Records a wrong guess from the team in control and passes the turn on
   * regardless — a miss costs that member their turn, it does not cost the
   * team the board. The third strike does, and opens the other side's one
   * steal attempt.
   */
  public strike(session: GameSession): { readonly strikes: number; readonly stealOpened: boolean } {
    session.familiadaStrikes = Math.min(MAX_FAMILIADA_STRIKES, session.familiadaStrikes + 1);
    session.familiadaWrongAnswerCount += 1;
    const stealOpened = session.familiadaStrikes >= MAX_FAMILIADA_STRIKES;
    session.familiadaIsStealPhase = stealOpened;

    if (stealOpened) {
      const stealTeamId = this.otherTeamId(session, session.familiadaControllingTeamId);
      session.familiadaStealTeamId = stealTeamId;
      session.familiadaCurrentAnswererPlayerId = this.firstEligibleMemberOf(session, stealTeamId);
    } else {
      this.passTurnWithinControllingTeam(session);
    }

    return { strikes: session.familiadaStrikes, stealOpened };
  }

  /** Judges the other team's single steal attempt — resolves the question's scoring either way. */
  public resolveSteal(
    session: GameSession,
    answerIndex: number | null,
  ): { readonly correct: boolean } {
    session.familiadaCurrentAnswererPlayerId = null;

    if (answerIndex === null || session.familiadaRevealedAnswerIndices.includes(answerIndex)) {
      session.familiadaStealOutcome = "missed";
      session.familiadaWrongAnswerCount += 1;
      return { correct: false };
    }

    this.revealAnswer(session, answerIndex);
    session.familiadaStealOutcome = "won";
    return { correct: true };
  }

  /**
   * Turns over everything nobody reached. Deliberately separate from
   * revealAnswerAt: these slots were never named, so they must not pass
   * the turn, count toward the board filling up, or — since the pot is
   * already paid by the time this runs — add to anyone's score.
   */
  public revealRemaining(session: GameSession): void {
    const answerKey = this.answerKeyFor(session.activeQuestion?.answerKey);

    session.familiadaRevealedAnswerIndices = answerKey.answers.map((_unused, index) => index);
    session.familiadaCurrentAnswererPlayerId = null;
    session.familiadaFaceoffTeamId = null;
    session.familiadaFaceoffLeader = null;
  }

  // --- Whose turn it is -------------------------------------------------

  private passTurnWithinControllingTeam(session: GameSession): void {
    session.familiadaCurrentAnswererPlayerId = this.nextTeamMemberAfter(
      session,
      session.familiadaControllingTeamId,
      session.familiadaCurrentAnswererPlayerId ?? session.familiadaControllingPlayerId,
    );
  }

  private teamIdOf(session: GameSession, playerId: string): string | null {
    return session.lobby.teamIdForPlayer(playerId);
  }

  /**
   * The side the question passes to. With more than two teams this walks
   * the list in order, which keeps a three-team session playable even
   * though the format assumes two.
   */
  private otherTeamId(session: GameSession, teamId: string | null): string | null {
    const teamIds = session.lobby.toLobbyState("").teams.map((team) => team.teamId);

    if (teamIds.length === 0) {
      return null;
    }

    if (teamId === null) {
      return teamIds[0] ?? null;
    }

    const index = teamIds.indexOf(teamId);
    return teamIds[(index + 1) % teamIds.length] ?? null;
  }

  /**
   * Everyone who could be asked to answer, in roster order. The moderator
   * and any observers are on the roster but never answer, so they are
   * filtered out here rather than at every call site.
   */
  private eligiblePlayerIds(session: GameSession, teamId: string | null): ReadonlyArray<string> {
    const players = session.lobby
      .toLobbyState("")
      .players.filter((player) => player.role === "player");

    if (teamId === null) {
      return players.map((player) => player.playerId);
    }

    return players.filter((player) => player.teamId === teamId).map((player) => player.playerId);
  }

  /**
   * Whoever on that side is next round after the last of them to speak in
   * this face-off. Attempts are a log in order, so the latest one from the
   * side is where its rotation stands.
   */
  private nextFaceoffCandidate(session: GameSession, teamId: string | null): string | null {
    const members = this.eligiblePlayerIds(session, teamId);

    if (members.length === 0) {
      return null;
    }

    const lastFromSide = [...session.familiadaFaceoffAttemptedPlayerIds]
      .reverse()
      .find((playerId) => members.includes(playerId));
    const index = lastFromSide === undefined ? -1 : members.indexOf(lastFromSide);

    return members[(index + 1) % members.length] ?? null;
  }

  private firstEligibleMemberOf(session: GameSession, teamId: string | null): string | null {
    return this.eligiblePlayerIds(session, teamId)[0] ?? null;
  }

  /**
   * The next member round the team, wrapping. A one-player team (or a
   * session with no teams at all, where everyone is their own side) simply
   * keeps answering, which is what a solo test session needs.
   */
  private nextTeamMemberAfter(
    session: GameSession,
    teamId: string | null,
    playerId: string | null,
  ): string | null {
    if (teamId === null) {
      return playerId;
    }

    const members = this.eligiblePlayerIds(session, teamId);

    if (members.length === 0) {
      return null;
    }

    const index = playerId === null ? -1 : members.indexOf(playerId);
    return members[(index + 1) % members.length] ?? null;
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
    session.familiadaControllingTeamId = null;
    session.familiadaCurrentAnswererPlayerId = null;
    session.familiadaFaceoffTeamId = null;
    session.familiadaFaceoffLeader = null;
    session.familiadaFaceoffAttemptedPlayerIds = [];
    session.familiadaStealTeamId = null;
    session.familiadaPotAwarded = false;
    session.familiadaStealOutcome = null;
    session.familiadaWrongAnswerCount = 0;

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
