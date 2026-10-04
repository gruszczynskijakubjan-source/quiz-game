import { randomInt, randomUUID, timingSafeEqual } from "node:crypto";
import { Injectable } from "@nestjs/common";
import {
  ERROR_CODES,
  astraSignalTheme,
  type ErrorCode,
  type LobbyTeam,
  type Quiz,
  type Theme,
} from "@quiz-game/contracts";
import { GameSession, GameSessionRegistry } from "./game-session-registry.js";
import { generateJoinCode } from "../domain/join-code.js";
import { UnknownPlayerError, type PlayerId } from "../domain/lobby-roster.js";

const MAX_JOIN_CODE_GENERATION_ATTEMPTS = 20;

export class SessionNotJoinableError extends Error {
  public readonly code: ErrorCode = ERROR_CODES.SESSION_NOT_JOINABLE;

  public constructor(sessionCode: string) {
    super(`Session "${sessionCode}" is not accepting new players (already started or ended).`);
  }
}

export class NotModeratorError extends Error {
  public readonly code: ErrorCode = ERROR_CODES.UNAUTHORIZED_MODERATOR_ACTION;

  public constructor() {
    super("Only the session's moderator may perform this action.");
  }
}

export class SessionFullError extends Error {
  public readonly code: ErrorCode = ERROR_CODES.SESSION_FULL;

  public constructor(maxPlayersPerSession: number) {
    super(`This session already has the maximum of ${maxPlayersPerSession} players.`);
  }
}

export class JoinCodeExhaustionError extends Error {
  public constructor() {
    super("Could not allocate a unique join code after multiple attempts.");
  }
}

export interface SessionLifecycleLimits {
  readonly maxPlayersPerSession: number;
}

/**
 * The Session Lifecycle Manager from docs/c4/03-components-game-engine.md:
 * creates sessions, admits players into the lobby, manages team
 * configuration, and gates the lobby -> active transition behind moderator
 * authorization (docs/09-moderator-authorization.md). SessionGateway is a
 * thin transport adapter over this service — no lobby business rule lives
 * in the gateway itself.
 */
@Injectable()
export class SessionLifecycleService {
  public constructor(
    private readonly sessionRegistry: GameSessionRegistry,
    private readonly limits: SessionLifecycleLimits,
  ) {}

  public createSession(
    hostDisplayName: string,
    uploadedQuiz?: Quiz,
    uploadedTheme?: Theme,
  ): {
    session: GameSession;
    moderatorPlayerId: PlayerId;
  } {
    const sessionCode = this.allocateJoinCode();
    const session = this.sessionRegistry.createSession(sessionCode);
    const moderatorPlayerId = randomUUID();

    session.lobby.addPlayer(moderatorPlayerId, hostDisplayName, "moderator");
    session.moderatorSecret = generateModeratorSecret();

    if (uploadedQuiz !== undefined) {
      session.customQuiz = uploadedQuiz;
    }
    session.theme = uploadedTheme ?? astraSignalTheme;

    return { session, moderatorPlayerId };
  }

  public joinSession(
    sessionCode: string,
    displayName: string,
    asObserver = false,
  ): { session: GameSession; playerId: PlayerId } {
    const session = this.sessionRegistry.getByCode(sessionCode);

    // An observer may arrive mid-game. Putting a screen on a session
    // already in progress is most of what the role is for, and someone
    // who cannot buzz, take a turn or score cannot disturb one.
    if (session.lobby.status !== "lobby" && !asObserver) {
      throw new SessionNotJoinableError(sessionCode);
    }

    if (session.lobby.status === "ended") {
      throw new SessionNotJoinableError(sessionCode);
    }

    if (session.lobby.playerCount >= this.limits.maxPlayersPerSession) {
      throw new SessionFullError(this.limits.maxPlayersPerSession);
    }

    const playerId = randomUUID();
    session.lobby.addPlayer(playerId, displayName, asObserver ? "observer" : "player");

    return { session, playerId };
  }

  public createTeam(
    session: GameSession,
    requestingPlayerId: PlayerId,
    teamName: string,
  ): LobbyTeam {
    this.assertModerator(session, requestingPlayerId);
    return session.lobby.createTeam(teamName);
  }

  public assignTeam(
    session: GameSession,
    requestingPlayerId: PlayerId,
    targetPlayerId: PlayerId,
    teamId: string | null,
  ): void {
    this.assertModerator(session, requestingPlayerId);

    if (!session.lobby.hasPlayer(targetPlayerId)) {
      throw new UnknownPlayerError(targetPlayerId);
    }

    session.lobby.assignPlayerTeam(targetPlayerId, teamId);
  }

  public startGame(session: GameSession, requestingPlayerId: PlayerId): void {
    this.assertModerator(session, requestingPlayerId);
    session.lobby.startGame();
  }

  private assertModerator(session: GameSession, playerId: PlayerId): void {
    if (!session.lobby.isModerator(playerId)) {
      throw new NotModeratorError();
    }
  }

  private allocateJoinCode(): string {
    for (let attempt = 0; attempt < MAX_JOIN_CODE_GENERATION_ATTEMPTS; attempt += 1) {
      const candidate = generateJoinCode();

      if (!this.sessionRegistry.hasSession(candidate)) {
        return candidate;
      }
    }

    throw new JoinCodeExhaustionError();
  }
}

/**
 * No 0/O, 1/I/L or 2/Z: the code is read off a screen and typed back in,
 * often by someone in a hurry, so characters that look alike are left out.
 */
const MODERATOR_SECRET_ALPHABET = "ABCDEFGHJKMNPQRSTUVWXY3456789";
const MODERATOR_SECRET_GROUP_LENGTH = 4;
const MODERATOR_SECRET_GROUPS = 2;

/**
 * Eight characters in two groups (e.g. "K7QM-4XWD"): about 4·10¹¹
 * combinations, far beyond guessing over a game's length, and still
 * short enough to jot down or read aloud.
 */
function generateModeratorSecret(): string {
  return Array.from({ length: MODERATOR_SECRET_GROUPS }, () =>
    Array.from(
      { length: MODERATOR_SECRET_GROUP_LENGTH },
      () => MODERATOR_SECRET_ALPHABET[randomInt(MODERATOR_SECRET_ALPHABET.length)],
    ).join(""),
  ).join("-");
}

/** Ignores case, spaces and the dash, so however the code is typed back it still matches. */
function normalizeModeratorSecret(secret: string): string {
  return secret.toUpperCase().replace(/[^A-Z0-9]/g, "");
}

/**
 * Whether a typed code matches the session's. Compared in constant time
 * so the response time leaks nothing about how many characters were
 * right.
 */
export function moderatorSecretMatches(expected: string, given: string): boolean {
  const expectedBytes = Buffer.from(normalizeModeratorSecret(expected));
  const givenBytes = Buffer.from(normalizeModeratorSecret(given));

  return expectedBytes.length === givenBytes.length && timingSafeEqual(expectedBytes, givenBytes);
}
