import type {
  ClassicQuizModeConfig,
  LobbyState,
  QuestionPhase,
  Quiz,
  Round,
  Theme,
} from "@quiz-game/contracts";
import { BuzzerQueue, type BuzzerQueueState } from "../domain/buzzer-queue.js";
import { LobbyRoster } from "../domain/lobby-roster.js";
import { QuestionStateMachine } from "../domain/question-state-machine.js";
import { ScoreBoard, type PlayerScore } from "../domain/score-board.js";
import { GameSession } from "./game-session-registry.js";

const SNAPSHOT_VERSION = 1;

/**
 * Everything a running game needs to carry on, as plain JSON — written to
 * the local database after every change so a crash or restart of the
 * server loses nothing. Timers are the one thing not kept: a restored
 * question simply waits for the moderator instead of counting down.
 */
export interface SessionSnapshot {
  readonly version: typeof SNAPSHOT_VERSION;
  readonly sessionCode: string;
  readonly savedAtEpochMs: number;
  readonly lobby: LobbyState;
  readonly scores: ReadonlyArray<PlayerScore>;
  readonly buzzerQueue: BuzzerQueueState;
  readonly phase: QuestionPhase;
  readonly moderatorSecret: string;
  readonly activeRound: Round | null;
  readonly activeQuestionIndex: number;
  readonly currentRoundIndex: number;
  readonly pictureFullscreenEnabled: boolean;
  readonly scoreboardBroadcastVisible: boolean;
  readonly customQuiz: Quiz | null;
  readonly theme: Theme;
  readonly pendingModeConfig: ClassicQuizModeConfig | null;
  readonly currentQuestionModeConfigOverride: ClassicQuizModeConfig | null;
  readonly roundCompleted: boolean;
  readonly pictureRevealPercent: number;
  readonly musicPlaybackOffsetMs: number;
  readonly abcdAnswers: ReadonlyArray<readonly [string, number]>;
  readonly answerRevealedQuestionId: string | null;
  readonly familiada: {
    readonly revealedAnswerIndices: number[];
    readonly strikes: number;
    readonly controllingPlayerId: string | null;
    readonly isStealPhase: boolean;
    readonly controllingTeamId: string | null;
    readonly currentAnswererPlayerId: string | null;
    readonly faceoffTeamId: string | null;
    /** Optional: snapshots saved before this field existed have none. */
    readonly faceoffLeader?: { playerId: string; answerIndex: number } | null;
    readonly faceoffAttemptedPlayerIds: string[];
    readonly stealTeamId: string | null;
    readonly potAwarded: boolean;
    readonly stealOutcome: "won" | "missed" | null;
    readonly wrongAnswerCount: number;
  };
}

export function toSessionSnapshot(session: GameSession): SessionSnapshot {
  return {
    version: SNAPSHOT_VERSION,
    sessionCode: session.sessionCode,
    savedAtEpochMs: Date.now(),
    lobby: session.lobby.toLobbyState(session.sessionCode),
    scores: session.scoreBoard.snapshot(),
    buzzerQueue: session.buzzerQueue.toState(),
    phase: session.currentQuestion.phase,
    moderatorSecret: session.moderatorSecret,
    activeRound: session.activeRound,
    activeQuestionIndex: session.activeQuestionIndex,
    currentRoundIndex: session.currentRoundIndex,
    pictureFullscreenEnabled: session.pictureFullscreenEnabled,
    scoreboardBroadcastVisible: session.scoreboardBroadcastVisible,
    customQuiz: session.customQuiz,
    theme: session.theme,
    pendingModeConfig: session.pendingModeConfig,
    currentQuestionModeConfigOverride: session.currentQuestionModeConfigOverride,
    roundCompleted: session.roundCompleted,
    // A running reveal or fragment is frozen where it is: the restored
    // game waits for the moderator rather than racing ahead unseen.
    pictureRevealPercent: session.pictureRevealPercent,
    musicPlaybackOffsetMs: session.musicPlaybackOffsetMs,
    abcdAnswers: [...session.abcdAnswers.entries()],
    answerRevealedQuestionId: session.answerRevealedQuestionId,
    familiada: {
      revealedAnswerIndices: session.familiadaRevealedAnswerIndices,
      strikes: session.familiadaStrikes,
      controllingPlayerId: session.familiadaControllingPlayerId,
      isStealPhase: session.familiadaIsStealPhase,
      controllingTeamId: session.familiadaControllingTeamId,
      currentAnswererPlayerId: session.familiadaCurrentAnswererPlayerId,
      faceoffTeamId: session.familiadaFaceoffTeamId,
      faceoffLeader: session.familiadaFaceoffLeader,
      faceoffAttemptedPlayerIds: session.familiadaFaceoffAttemptedPlayerIds,
      stealTeamId: session.familiadaStealTeamId,
      potAwarded: session.familiadaPotAwarded,
      stealOutcome: session.familiadaStealOutcome,
      wrongAnswerCount: session.familiadaWrongAnswerCount,
    },
  };
}

export function restoreSession(snapshot: SessionSnapshot): GameSession {
  // A restored session counts as just active, so it isn't reaped before
  // anyone has had the chance to reconnect.
  const session = new GameSession(snapshot.sessionCode, Date.now());
  session.lobby = LobbyRoster.fromLobbyState(snapshot.lobby);
  session.scoreBoard = ScoreBoard.fromSnapshot(snapshot.scores);
  session.buzzerQueue = BuzzerQueue.fromState(snapshot.buzzerQueue);
  session.currentQuestion = QuestionStateMachine.inPhase(snapshot.phase);
  session.moderatorSecret = snapshot.moderatorSecret;
  session.activeRound = snapshot.activeRound;
  session.activeQuestionIndex = snapshot.activeQuestionIndex;
  session.currentRoundIndex = snapshot.currentRoundIndex;
  session.pictureFullscreenEnabled = snapshot.pictureFullscreenEnabled;
  session.scoreboardBroadcastVisible = snapshot.scoreboardBroadcastVisible;
  session.customQuiz = snapshot.customQuiz;
  session.theme = snapshot.theme;
  session.pendingModeConfig = snapshot.pendingModeConfig;
  session.currentQuestionModeConfigOverride = snapshot.currentQuestionModeConfigOverride;
  session.roundCompleted = snapshot.roundCompleted;
  session.pictureRevealPercent = snapshot.pictureRevealPercent;
  session.pictureRevealStartEpochMs = null;
  session.musicPlaybackOffsetMs = snapshot.musicPlaybackOffsetMs;
  session.musicPlaybackStartEpochMs = null;
  session.abcdAnswers = new Map(snapshot.abcdAnswers);
  session.answerRevealedQuestionId = snapshot.answerRevealedQuestionId;

  const familiada = snapshot.familiada;
  session.familiadaRevealedAnswerIndices = [...familiada.revealedAnswerIndices];
  session.familiadaStrikes = familiada.strikes;
  session.familiadaControllingPlayerId = familiada.controllingPlayerId;
  session.familiadaIsStealPhase = familiada.isStealPhase;
  session.familiadaControllingTeamId = familiada.controllingTeamId;
  session.familiadaCurrentAnswererPlayerId = familiada.currentAnswererPlayerId;
  session.familiadaFaceoffTeamId = familiada.faceoffTeamId;
  session.familiadaFaceoffLeader = familiada.faceoffLeader ?? null;
  session.familiadaFaceoffAttemptedPlayerIds = [...familiada.faceoffAttemptedPlayerIds];
  session.familiadaStealTeamId = familiada.stealTeamId;
  session.familiadaPotAwarded = familiada.potAwarded;
  session.familiadaStealOutcome = familiada.stealOutcome;
  session.familiadaWrongAnswerCount = familiada.wrongAnswerCount;

  return session;
}
