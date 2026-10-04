import { z } from "zod";
import type { ActionResult } from "./action-result.js";
import { quizSchema } from "./quiz.js";
import { themeSchema, type Theme } from "./theme.js";

/**
 * Lobby schemas — docs/00-assumptions.md §3.2: players join a lobby before
 * the game starts, teams are configured, and the session only leaves
 * "lobby" once the moderator (docs/09-moderator-authorization.md) explicitly
 * starts it. Kept as its own event/payload family, separate from the
 * in-game GameEvent union in game-events.ts, since a lobby has no notion of
 * questions/scoring — see docs/08-api-surface.md §4 for why the two stay
 * distinct closed sets rather than one grab-bag union.
 */

/**
 * "observer" watches and nothing else: same screen as a player, no
 * buzzer, no turn in any mode's rotation, no score. It is a role rather
 * than a client-side flag because the server has to enforce it — a
 * hidden buzzer is not the same as one that cannot be pressed.
 */
export const playerRoleSchema = z.enum(["player", "moderator", "observer"]);
export type PlayerRole = z.infer<typeof playerRoleSchema>;

export const sessionStatusSchema = z.enum(["lobby", "active", "ended"]);
export type SessionStatus = z.infer<typeof sessionStatusSchema>;

export const lobbyPlayerSchema = z.object({
  playerId: z.string().min(1),
  displayName: z.string().min(1),
  role: playerRoleSchema,
  teamId: z.string().min(1).nullable(),
  connectionState: z.enum(["connected", "disconnected"]),
});
export type LobbyPlayer = z.infer<typeof lobbyPlayerSchema>;

export const lobbyTeamSchema = z.object({
  teamId: z.string().min(1),
  teamName: z.string().min(1),
});
export type LobbyTeam = z.infer<typeof lobbyTeamSchema>;

export const lobbyStateSchema = z.object({
  sessionCode: z.string().min(1),
  status: sessionStatusSchema,
  players: z.array(lobbyPlayerSchema),
  teams: z.array(lobbyTeamSchema),
});
export type LobbyState = z.infer<typeof lobbyStateSchema>;

// Client -> server payloads (docs/08-api-surface.md §2, lobby-specific additions)

export const createSessionPayloadSchema = z.object({
  displayName: z.string().trim().min(1),
  /**
   * The moderator's exported quiz file (docs/21-quiz-versioning.md),
   * loaded client-side and sent along with session creation — see
   * docs/00-assumptions.md §3.7's "start a session from a quiz file"
   * requirement. Optional: omitting it plays the built-in demo round
   * (apps/backend/src/game/domain/demo-round.ts), same as before this field
   * existed.
   */
  quiz: quizSchema.optional(),
  theme: themeSchema.optional(),
});
export type CreateSessionPayload = z.infer<typeof createSessionPayloadSchema>;

export const joinSessionPayloadSchema = z.object({
  sessionCode: z.string().trim().min(1),
  displayName: z.string().trim().min(1),
  /**
   * Join to watch rather than to play. Unlike a player, an observer may
   * also arrive after the game has started — being able to put a screen
   * on the session mid-game is most of the point of the role.
   */
  asObserver: z.boolean().default(false),
});
export type JoinSessionPayload = z.infer<typeof joinSessionPayloadSchema>;

export const createTeamPayloadSchema = z.object({
  teamName: z.string().trim().min(1),
});
export type CreateTeamPayload = z.infer<typeof createTeamPayloadSchema>;

export const assignTeamPayloadSchema = z.object({
  playerId: z.string().min(1),
  teamId: z.string().min(1).nullable(),
});
export type AssignTeamPayload = z.infer<typeof assignTeamPayloadSchema>;

// Server -> caller acknowledgements — every lobby action resolves with an
// ActionResult (packages/contracts/src/action-result.ts) instead of relying
// on a thrown WsException, so the UI always has a concrete, typed error to
// show rather than a hung request. Re-exported under this name for callers
// that only ever deal with lobby actions.
export type LobbyActionResult<TData extends object = object> = ActionResult<TData>;

export interface CreateSessionResult {
  readonly sessionCode: string;
  readonly playerId: string;
  readonly lobby: LobbyState;
  /** The session's active theme — the uploaded quiz's theme if one was given at creation, otherwise the default (astra-signal). */
  readonly theme: Theme;
  /**
   * The moderator's way back in: entered with the session code, it
   * reclaims the moderator seat from any browser, even after this one has
   * been closed. Shown only to the moderator.
   */
  readonly moderatorSecret: string;
}

export interface JoinSessionResult {
  readonly playerId: string;
  readonly lobby: LobbyState;
  readonly theme: Theme;
  /** Whether the session's quiz opens with Familiada, whose set replaces the theme while it runs. */
  readonly opensWithFamiliada: boolean;
}

/**
 * A look at a session before joining it: just what the join form needs
 * to dress itself the way the room will look, so someone arriving from
 * the QR code sees the game's theme while typing their name rather than
 * the default one.
 */
export const peekSessionPayloadSchema = z.object({
  sessionCode: z.string().trim().min(1),
});
export type PeekSessionPayload = z.infer<typeof peekSessionPayloadSchema>;

export interface PeekSessionResult {
  readonly theme: Theme;
  readonly opensWithFamiliada: boolean;
}

// Server -> room broadcasts

export const lobbyUpdatedEventSchema = z.object({
  type: z.literal("lobbyUpdated"),
  lobby: lobbyStateSchema,
});
export type LobbyUpdatedEvent = z.infer<typeof lobbyUpdatedEventSchema>;

export const sessionStatusChangedEventSchema = z.object({
  type: z.literal("sessionStatusChanged"),
  sessionCode: z.string().min(1),
  status: sessionStatusSchema,
});
export type SessionStatusChangedEvent = z.infer<typeof sessionStatusChangedEventSchema>;

export const lobbyEventSchema = z.discriminatedUnion("type", [
  lobbyUpdatedEventSchema,
  sessionStatusChangedEventSchema,
]);
export type LobbyEvent = z.infer<typeof lobbyEventSchema>;
