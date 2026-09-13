import { z } from "zod";
import { type BuzzerEntry, type QuestionPhase } from "./game-events.js";
import type { LobbyState, PlayerRole } from "./lobby.js";
import type { Theme } from "./theme.js";
import type { ClassicQuizModeConfig } from "./game-modes/classic-quiz.js";

/**
 * Lets a client that lost its socket (closed tab, refresh, dropped Wi-Fi)
 * re-attach to the session it already joined, instead of being stuck at
 * the "create or join" screen with no way back in
 * (docs/00-assumptions.md §3.2's resilience requirement). There's no
 * account system to reauthenticate against, so the client is trusted to
 * hold onto the playerId it was issued at createSession/joinSession time
 * (persisted client-side) and present it back here.
 */
export const rejoinSessionPayloadSchema = z.object({
  sessionCode: z.string().trim().min(1),
  playerId: z.string().min(1),
});
export type RejoinSessionPayload = z.infer<typeof rejoinSessionPayloadSchema>;

export interface RejoinedQuestion {
  readonly roundId: string;
  readonly questionId: string;
  readonly prompt: string;
  readonly options: ReadonlyArray<string>;
  readonly questionNumber: number;
  readonly totalQuestions: number;
  readonly phase: QuestionPhase;
  readonly phaseDeadlineEpochMs?: number;
  readonly buzzerQueue: ReadonlyArray<BuzzerEntry>;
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
  /** Null before the moderator has started the round, or once it's presenting a question. */
  readonly currentQuestion: RejoinedQuestion | null;
  readonly roundCompleted: boolean;
  readonly playerScores: ReadonlyArray<RejoinedPlayerScore>;
  readonly teamScores: ReadonlyArray<RejoinedTeamScore>;
}
