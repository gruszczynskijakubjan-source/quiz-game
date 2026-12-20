import { z } from "zod";
import { type BuzzerEntry, type FamiliadaBoardSlot, type QuestionPhase } from "./game-events.js";
import type { LobbyState, PlayerRole } from "./lobby.js";
import type { Theme } from "./theme.js";
import type { ClassicQuizModeConfig } from "./game-modes/classic-quiz.js";
import type { RevealMode, RevealStyle } from "./game-modes/guess-the-picture.js";
import type { MusicPlayOn } from "./game-modes/guess-the-music.js";

/**
 * Lets a client that lost its socket (closed tab, refresh, dropped Wi-Fi)
 * re-attach to the session it already joined, instead of being stuck at
 * the "create or join" screen with no way back in
 * (docs/00-assumptions.md §3.2's resilience requirement). There's no
 * account system to reauthenticate against, so the client is trusted to
 * hold onto the playerId it was issued at createSession/joinSession time
 * (persisted client-side) and present it back here.
 */
/**
 * Gets back into a session after a refresh or a dropped connection.
 * Normally the browser still holds its playerId; `moderatorSecret` is the
 * fallback for the one person who cannot be locked out — a moderator who
 * closed the whole browser, or switched to another device, and so has no
 * playerId left — and puts them straight back in as the moderator.
 */
export const rejoinSessionPayloadSchema = z
  .object({
    sessionCode: z.string().trim().min(1),
    playerId: z.string().min(1).optional(),
    moderatorSecret: z.string().trim().min(1).optional(),
  })
  .refine((payload) => payload.playerId !== undefined || payload.moderatorSecret !== undefined, {
    message: "Either playerId or moderatorSecret is required.",
  });
export type RejoinSessionPayload = z.infer<typeof rejoinSessionPayloadSchema>;

export interface RejoinedQuestion {
  readonly roundId: string;
  readonly questionId: string;
  readonly prompt: string;
  readonly mediaUrl?: string;
  readonly options: ReadonlyArray<string>;
  readonly questionNumber: number;
  readonly totalQuestions: number;
  readonly phase: QuestionPhase;
  readonly phaseDeadlineEpochMs?: number;
  readonly buzzerQueue: ReadonlyArray<BuzzerEntry>;
}

export interface RejoinedPictureQuestion {
  readonly roundId: string;
  readonly questionId: string;
  readonly imageUrl: string;
  readonly questionNumber: number;
  readonly totalQuestions: number;
  readonly phase: QuestionPhase;
  readonly phaseDeadlineEpochMs?: number;
  readonly buzzerQueue: ReadonlyArray<BuzzerEntry>;
  readonly revealMode: RevealMode;
  readonly revealStyle: RevealStyle;
  readonly revealDurationMs: number;
  readonly revealStepPercent: number;
  /**
   * How far the picture is revealed (0-100). In "timer" mode this is the
   * point the clock is counting on from — see revealStartEpochMs — and
   * the whole reveal when the timer is paused for an answer.
   */
  readonly revealPercent: number;
  readonly revealStartEpochMs?: number;
  /** Whether the moderator has enlarged this question's image to fill every player's screen. */
  readonly fullscreen: boolean;
}

export interface RejoinedMusicQuestion {
  readonly roundId: string;
  readonly questionId: string;
  /** Null for players when the round plays on the moderator's device only. */
  readonly audioUrl: string | null;
  readonly startSeconds: number;
  readonly clipDurationMs: number;
  readonly playOn: MusicPlayOn;
  readonly questionNumber: number;
  readonly totalQuestions: number;
  readonly phase: QuestionPhase;
  readonly buzzerQueue: ReadonlyArray<BuzzerEntry>;
  readonly playbackOffsetMs: number;
  readonly playbackStartEpochMs: number | null;
}

export interface RejoinedFamiliadaQuestion {
  readonly roundId: string;
  readonly questionId: string;
  readonly prompt: string;
  readonly answerCount: number;
  readonly questionNumber: number;
  readonly totalQuestions: number;
  readonly phase: QuestionPhase;
  readonly phaseDeadlineEpochMs?: number;
  readonly buzzerQueue: ReadonlyArray<BuzzerEntry>;
  readonly revealedAnswers: ReadonlyArray<FamiliadaBoardSlot>;
  readonly strikes: number;
  readonly controllingPlayerId: string | null;
  readonly isStealPhase: boolean;
  /** The same turn state familiadaBoardChangedEvent carries — see its field docs. */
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
  /** Only populated for the rejoining player when they're the moderator — see familiadaAnswerKeyRevealedEvent. */
  readonly moderatorAnswerKey: ReadonlyArray<FamiliadaBoardSlot> | null;
}

export interface RejoinedPlayerScore {
  readonly playerId: string;
  readonly systemPoints: number;
  readonly manualPoints: number;
}

export interface RejoinedTeamScore {
  readonly teamId: string;
  readonly systemPoints: number;
  readonly manualPoints: number;
}

export interface RejoinSessionResult {
  readonly playerId: string;
  readonly displayName: string;
  readonly role: PlayerRole;
  readonly lobby: LobbyState;
  readonly theme: Theme;
  readonly timerSettings: ClassicQuizModeConfig;
  /** Null unless the active round is classic-quiz and a question is presenting. */
  readonly currentQuestion: RejoinedQuestion | null;
  /** Null unless the active round is guess-the-picture and a question is presenting. */
  readonly currentPictureQuestion: RejoinedPictureQuestion | null;
  /** Null unless the active round is familiada and a question is presenting. */
  readonly currentFamiliadaQuestion: RejoinedFamiliadaQuestion | null;
  /** Null unless the active round is guess-the-music and a question is presenting. */
  readonly currentMusicQuestion: RejoinedMusicQuestion | null;
  readonly roundCompleted: boolean;
  readonly playerScores: ReadonlyArray<RejoinedPlayerScore>;
  readonly teamScores: ReadonlyArray<RejoinedTeamScore>;
  /** Which round of the session's quiz is active — lets a rejoining moderator's round switcher highlight the right one even without re-uploading the quiz file. */
  readonly currentRoundIndex: number;
  readonly totalRounds: number;
  /** Whether the moderator currently has the scoreboard broadcast to every player's screen. */
  readonly scoreboardVisible: boolean;
  /** The moderator's hurry-up countdown, if one is running — see moderatorCountdownChangedEvent. */
  readonly moderatorCountdown: {
    readonly endsAtEpochMs: number;
    readonly durationMs: number;
  } | null;
  /** Only for the moderator, so a moderator who reconnects can still see and copy it. */
  readonly moderatorSecret: string | null;
  /** The answer to the question on screen, for the moderator only — see moderatorAnswerRevealedEvent. */
  readonly moderatorAnswerText: string | null;
  /** Players rejected on the question in progress — see buzzerQueueUpdatedEvent.rejectedPlayerIds. */
  readonly rejectedPlayerIds: ReadonlyArray<string>;
  /** The server's clock when this was answered — see questionStateChangedEvent.serverNowEpochMs. */
  readonly serverNowEpochMs: number;
  /** The right answer, once the question on screen has closed — see answerRevealedEvent. */
  readonly revealedAnswer: {
    readonly questionId: string;
    readonly answerText: string;
    readonly correctOptionIndex: number | null;
  } | null;
  /** The rejoining player's own ABCD pick for the question on screen, if they made one. */
  readonly ownAbcdAnswerIndex: number | null;
  /** Only for a rejoining moderator: everyone's ABCD picks so far — see abcdAnswersUpdatedEvent. */
  readonly moderatorAbcdAnswers: {
    readonly answers: ReadonlyArray<{
      readonly playerId: string;
      readonly playerDisplayName: string;
      readonly teamId: string | null;
      readonly selectedOptionIndex: number;
      readonly correct: boolean;
    }>;
    readonly playerCount: number;
    readonly allAnswered: boolean;
  } | null;
}
