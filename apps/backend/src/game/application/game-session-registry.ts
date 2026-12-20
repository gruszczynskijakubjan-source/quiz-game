import { Injectable } from "@nestjs/common";
import {
  ERROR_CODES,
  astraSignalTheme,
  type ClassicQuizModeConfig,
  type ErrorCode,
  type Question,
  type Quiz,
  type Round,
  type Theme,
} from "@quiz-game/contracts";
import { BuzzerQueue } from "../domain/buzzer-queue.js";
import { QuestionStateMachine } from "../domain/question-state-machine.js";
import { LobbyRoster } from "../domain/lobby-roster.js";
import { ScoreBoard } from "../domain/score-board.js";

export type SessionCode = string;

const NO_ACTIVE_QUESTION_INDEX = -1;

export class GameSession {
  public buzzerQueue = new BuzzerQueue();
  public currentQuestion = new QuestionStateMachine();
  // Not readonly only so a session saved before a restart can be rebuilt
  // (session-snapshot.ts); nothing else replaces them.
  public lobby = new LobbyRoster();
  public scoreBoard = new ScoreBoard();
  public connectedPlayerCount = 0;

  /** The moderator's reclaim code — see CreateSessionResult.moderatorSecret. Set once, when the session is created. */
  public moderatorSecret = "";

  /** Set once the moderator starts the round; null before that. */
  public activeRound: Round | null = null;
  public activeQuestionIndex = NO_ACTIVE_QUESTION_INDEX;

  /**
   * Which round of customQuiz.rounds is active — moderator.switchRound
   * (docs/00-assumptions.md §3.7) moves this to jump between game modes
   * mid-session while the roster (LobbyRoster) and scoreBoard below stay
   * exactly as they are, since neither is round-scoped.
   */
  public currentRoundIndex = 0;

  /** Whether the moderator has enlarged the current picture question to fill every player's screen (guess-the-picture only). Reset whenever the session switches rounds. */
  public pictureFullscreenEnabled = false;

  /** Whether the moderator has put the scoreboard up on every player's screen at once — mode-agnostic, unlike pictureFullscreenEnabled. */
  public scoreboardBroadcastVisible = false;

  /**
   * A quiz uploaded at session-creation time (docs/00-assumptions.md §3.7 —
   * "start a session from a quiz file"), used instead of the built-in demo
   * round when present. Null means "play the demo round", same behavior as
   * before this field existed.
   */
  public customQuiz: Quiz | null = null;
  public theme: Theme = astraSignalTheme;

  /**
   * Timer settings the moderator chose before starting the round
   * (docs/00-assumptions.md §3.5 — "set timers before the lobby opens the
   * game"). Applied once, when the round starts, on top of whatever the
   * demo round or uploaded quiz already specified; null means "use that
   * baked-in config unchanged".
   */
  public pendingModeConfig: ClassicQuizModeConfig | null = null;

  /**
   * A moderator's "just this question" timer edit (docs/00-assumptions.md
   * §3.5) — takes precedence over activeRound.modeConfig for the question
   * in progress only, and is cleared every time a new question begins.
   */
  public currentQuestionModeConfigOverride: ClassicQuizModeConfig | null = null;

  /**
   * The epoch-ms deadline the current phase will auto-advance at, mirrored
   * from every broadcastQuestionState call so a rejoining client
   * (docs/00-assumptions.md §3.2's resilience requirement) can be told the
   * countdown already in progress instead of losing it on reconnect. Null
   * when the current phase has no active timer.
   */
  public phaseDeadlineEpochMs: number | null = null;

  /**
   * How long the buzz-in countdown had left when someone buzzed and it
   * was paused. Rejecting their answer reopens the buzzer with exactly
   * this much time, rather than the full timeout again or none at all.
   */
  public pausedBuzzInRemainingMs: number | null = null;

  /**
   * Each player's ABCD pick for the question on screen — one each, the
   * first one counts. Reset whenever a new question begins.
   */
  public abcdAnswers = new Map<string, number>();

  /** The question whose right answer has already been shown to everyone, so closing it twice doesn't show it twice. */
  public answerRevealedQuestionId: string | null = null;

  /** Set once the round has no more questions to present — lets a rejoining client show the same "round complete" state a still-connected client would see. */
  public roundCompleted = false;

  /** The "guess-the-picture" mode's moderator-driven reveal progress (0-100), reset every time a new question begins. Unused by other modes. */
  public pictureRevealPercent = 0;

  /** The "guess-the-picture" mode's "timer" reveal start time, so a rejoining client can compute how far the reveal has progressed. Null outside that mode/reveal style. */
  public pictureRevealStartEpochMs: number | null = null;

  /** The "guess-the-music" fragment's position: this many ms in, plus time since musicPlaybackStartEpochMs while playing (null = paused). */
  public musicPlaybackOffsetMs = 0;

  public musicPlaybackStartEpochMs: number | null = null;

  /** Whether it was someone buzzing in that stopped the fragment, so a rejection plays it on but a moderator's pause stays put. */
  public musicPausedForAnswer = false;

  /** The "familiada" mode's board state — which slots are revealed, how many strikes the controlling team has taken, who has control, and whether the other team is on their one steal attempt. Reset every time a new question begins. */
  public familiadaRevealedAnswerIndices: number[] = [];
  public familiadaStrikes = 0;
  public familiadaControllingPlayerId: string | null = null;
  public familiadaIsStealPhase = false;

  /**
   * Whose turn it is, which is what makes familiada a two-team duel rather
   * than a board the moderator fills in. The face-off passes from side to
   * side until somebody lands an answer; after that the winning team works
   * through the board one member at a time.
   */
  public familiadaControllingTeamId: string | null = null;
  public familiadaCurrentAnswererPlayerId: string | null = null;
  public familiadaFaceoffTeamId: string | null = null;
  /**
   * A face-off answer that was on the board but not the top one. The other
   * side then gets one attempt and takes the question only by beating it;
   * otherwise it goes to whoever gave this answer.
   */
  public familiadaFaceoffLeader: { playerId: string; answerIndex: number } | null = null;
  /** Nobody gets a second face-off attempt, so every attempt taken is remembered until the next question. */
  public familiadaFaceoffAttemptedPlayerIds: string[] = [];
  public familiadaStealTeamId: string | null = null;
  /**
   * Set once the pot has been paid out. Revealing the slots nobody reached
   * happens after that, and must not pay it a second time.
   */
  public familiadaPotAwarded = false;
  public familiadaStealOutcome: "won" | "missed" | null = null;
  /**
   * Every wrong answer this question — face-off misses, strikes and a
   * missed steal alike. Only strikes are counted on the board, but the
   * room should hear every miss, and this is what tells clients one
   * just happened.
   */
  public familiadaWrongAnswerCount = 0;

  /** The moderator's hurry-up countdown on everyone's screen; it decides nothing when it runs out. */
  public moderatorCountdown: { endsAtEpochMs: number; durationMs: number } | null = null;

  private lastActivityAtEpochMs: number;

  public constructor(
    public readonly sessionCode: SessionCode,
    currentTimeEpochMs: number,
  ) {
    this.lastActivityAtEpochMs = currentTimeEpochMs;
  }

  public get realtimeRoomName(): string {
    return `session:${this.sessionCode}`;
  }

  /** A room only the moderator's own socket joins — for events (like familiada's answer key) the rest of the room must never see. */
  public get moderatorRoomName(): string {
    return `session:${this.sessionCode}:moderator`;
  }

  public get activeQuestion(): Question | null {
    if (this.activeRound === null || this.activeQuestionIndex === NO_ACTIVE_QUESTION_INDEX) {
      return null;
    }

    return this.activeRound.questions[this.activeQuestionIndex] ?? null;
  }

  public get lastActivityAt(): number {
    return this.lastActivityAtEpochMs;
  }

  public recordActivity(currentTimeEpochMs: number): void {
    this.lastActivityAtEpochMs = currentTimeEpochMs;
  }

  public isIdleSince(currentTimeEpochMs: number, idleTimeoutMs: number): boolean {
    const hasNoConnectedPlayers = this.connectedPlayerCount === 0;
    const idleDurationMs = currentTimeEpochMs - this.lastActivityAtEpochMs;
    return hasNoConnectedPlayers && idleDurationMs >= idleTimeoutMs;
  }
}

export class UnknownSessionError extends Error {
  public readonly code: ErrorCode = ERROR_CODES.UNKNOWN_SESSION;

  public constructor(sessionCode: SessionCode) {
    super(`No active game session for code "${sessionCode}".`);
  }
}

export class SessionCapacityExceededError extends Error {
  public readonly code: ErrorCode = ERROR_CODES.SERVER_AT_CAPACITY;

  public constructor(maxConcurrentSessions: number) {
    super(`Cannot create a new session: the server is at capacity (${maxConcurrentSessions}).`);
  }
}

/**
 * Where sessions are saved so they outlive the server process — see
 * SessionPersistenceService. Optional, so tests can run purely in memory.
 */
export interface SessionPersistence {
  save(session: GameSession): void;
  restore(sessionCode: SessionCode): GameSession | null;
}

export interface GameSessionRegistryLimits {
  readonly maxConcurrentSessions: number;
  readonly sessionIdleTimeoutMs: number;
}

/**
 * In-memory registry giving each session code its own GameSession instance.
 * This is the explicit isolation boundary discussed in
 * docs/02-backend-frontend-split-elixir-vs-typescript.md — Node has no
 * per-session process isolation, so the application layer provides it.
 *
 * Also owns the reaping policy from docs/17-session-lifecycle-and-capacity.md:
 * a session with no connected players for longer than sessionIdleTimeoutMs is
 * removed automatically, so an abandoned lobby does not live in memory forever.
 */
@Injectable()
export class GameSessionRegistry {
  private readonly sessionsByCode = new Map<SessionCode, GameSession>();
  private readonly pendingSaves = new Set<SessionCode>();

  public constructor(
    private readonly limits: GameSessionRegistryLimits,
    private readonly persistence: SessionPersistence | null = null,
  ) {}

  /**
   * Saves the session to the local database. Many changes in one go (an
   * action plus the broadcasts it triggers) collapse into a single write
   * on the next turn of the event loop.
   */
  public persist(sessionCode: SessionCode): void {
    if (this.persistence === null || this.pendingSaves.has(sessionCode)) {
      return;
    }

    this.pendingSaves.add(sessionCode);
    setImmediate(() => {
      this.pendingSaves.delete(sessionCode);
      const session = this.sessionsByCode.get(sessionCode);
      if (session !== undefined) {
        this.persistence?.save(session);
      }
    });
  }

  public createSession(sessionCode: SessionCode): GameSession {
    if (this.sessionsByCode.size >= this.limits.maxConcurrentSessions) {
      throw new SessionCapacityExceededError(this.limits.maxConcurrentSessions);
    }

    const session = new GameSession(sessionCode, Date.now());
    this.sessionsByCode.set(sessionCode, session);
    return session;
  }

  public hasSession(sessionCode: SessionCode): boolean {
    return (
      this.sessionsByCode.has(sessionCode) || this.restoreFromPersistence(sessionCode) !== null
    );
  }

  public getByCode(sessionCode: SessionCode): GameSession {
    const session =
      this.sessionsByCode.get(sessionCode) ?? this.restoreFromPersistence(sessionCode) ?? undefined;

    if (session === undefined) {
      throw new UnknownSessionError(sessionCode);
    }

    return session;
  }

  /**
   * Brings a saved session back into memory — after a crash or restart,
   * or once an idle one was reaped from memory. Its players reconnect on
   * their own and pick up where they were.
   */
  private restoreFromPersistence(sessionCode: SessionCode): GameSession | null {
    const restored = this.persistence?.restore(sessionCode) ?? null;

    if (restored !== null) {
      this.sessionsByCode.set(sessionCode, restored);
    }

    return restored;
  }

  public endSession(sessionCode: SessionCode): void {
    this.sessionsByCode.delete(sessionCode);
  }

  /**
   * Ends every session that has had no connected players for at least
   * sessionIdleTimeoutMs. Intended to be called on an interval from
   * main.ts — see docs/17-session-lifecycle-and-capacity.md §1.
   */
  public pruneInactiveSessions(currentTimeEpochMs: number = Date.now()): SessionCode[] {
    const prunedSessionCodes: SessionCode[] = [];

    for (const [sessionCode, session] of this.sessionsByCode) {
      if (session.isIdleSince(currentTimeEpochMs, this.limits.sessionIdleTimeoutMs)) {
        this.sessionsByCode.delete(sessionCode);
        prunedSessionCodes.push(sessionCode);
      }
    }

    return prunedSessionCodes;
  }
}
