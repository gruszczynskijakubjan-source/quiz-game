import { describe, expect, it } from "vitest";
import { GameSessionRegistry } from "./game-session-registry.js";
import {
  CannotKickModeratorError,
  DisplayNameTakenError,
  NotModeratorError,
  SessionFullError,
  SessionLifecycleService,
} from "./session-lifecycle.service.js";

function createService(maxPlayersPerSession = 40): SessionLifecycleService {
  const registry = new GameSessionRegistry({
    maxConcurrentSessions: 200,
    sessionIdleTimeoutMs: 1000,
  });
  return new SessionLifecycleService(registry, { maxPlayersPerSession });
}

describe("SessionLifecycleService", () => {
  it("creates a session with its creator seated as the moderator", () => {
    const service = createService();

    const { session, moderatorPlayerId } = service.createSession("Marta");

    expect(session.lobby.isModerator(moderatorPlayerId)).toBe(true);
    expect(session.lobby.playerCount).toBe(1);
  });

  it("allocates a 4-character join code", () => {
    const service = createService();

    const { session } = service.createSession("Marta");

    expect(session.sessionCode).toHaveLength(4);
  });

  it("lets a second player join an existing lobby session", () => {
    const service = createService();
    const { session } = service.createSession("Marta");

    const joined = service.joinSession(session.sessionCode, "Kuba");

    expect(joined.session).toBe(session);
    expect(session.lobby.isModerator(joined.playerId)).toBe(false);
    expect(session.lobby.playerCount).toBe(2);
  });

  it("lets a player join a session that has already started", () => {
    const service = createService();
    const { session, moderatorPlayerId } = service.createSession("Marta");
    service.startGame(session, moderatorPlayerId);

    const joined = service.joinSession(session.sessionCode, "Kuba");

    expect(session.lobby.getPlayer(joined.playerId)?.role).toBe("player");
  });

  it("refuses a name someone in the session already has, ignoring case and spaces", () => {
    const service = createService();
    const { session } = service.createSession("Marta");
    service.joinSession(session.sessionCode, "Kuba");

    expect(() => service.joinSession(session.sessionCode, "  kuba ")).toThrow(
      DisplayNameTakenError,
    );
    expect(() => service.joinSession(session.sessionCode, "MARTA")).toThrow(DisplayNameTakenError);
    expect(() => service.joinSession(session.sessionCode, "Kuba2")).not.toThrow();
  });

  it("numbers an observer whose name is taken instead of refusing it", () => {
    const service = createService();
    const { session } = service.createSession("Marta");
    service.joinSession(session.sessionCode, "Ekran", true);

    const second = service.joinSession(session.sessionCode, "Ekran", true);

    expect(session.lobby.getPlayer(second.playerId)?.displayName).toBe("Ekran 2");
  });

  it("lets the moderator remove a player, freeing their name", () => {
    const service = createService();
    const { session, moderatorPlayerId } = service.createSession("Marta");
    const { playerId } = service.joinSession(session.sessionCode, "Kuba");

    service.kickPlayer(session, moderatorPlayerId, playerId);

    expect(session.lobby.hasPlayer(playerId)).toBe(false);
    expect(() => service.joinSession(session.sessionCode, "Kuba")).not.toThrow();
  });

  it("refuses a kick from anyone but the moderator, and of the moderator", () => {
    const service = createService();
    const { session, moderatorPlayerId } = service.createSession("Marta");
    const { playerId } = service.joinSession(session.sessionCode, "Kuba");

    expect(() => service.kickPlayer(session, playerId, moderatorPlayerId)).toThrow(
      NotModeratorError,
    );
    expect(() => service.kickPlayer(session, moderatorPlayerId, moderatorPlayerId)).toThrow(
      CannotKickModeratorError,
    );
  });

  it("refuses to join once the session is at its player capacity", () => {
    const service = createService(1);
    const { session } = service.createSession("Marta");

    expect(() => service.joinSession(session.sessionCode, "Kuba")).toThrow(SessionFullError);
  });

  it("lets the moderator create a team", () => {
    const service = createService();
    const { session, moderatorPlayerId } = service.createSession("Marta");

    const team = service.createTeam(session, moderatorPlayerId, "Owls");

    expect(session.lobby.toLobbyState(session.sessionCode).teams).toContainEqual(team);
  });

  it("refuses a non-moderator creating a team", () => {
    const service = createService();
    const { session } = service.createSession("Marta");
    const { playerId } = service.joinSession(session.sessionCode, "Kuba");

    expect(() => service.createTeam(session, playerId, "Owls")).toThrow(NotModeratorError);
  });

  it("refuses a non-moderator starting the game", () => {
    const service = createService();
    const { session } = service.createSession("Marta");
    const { playerId } = service.joinSession(session.sessionCode, "Kuba");

    expect(() => service.startGame(session, playerId)).toThrow(NotModeratorError);
  });

  it("moves the session to active once the moderator starts it", () => {
    const service = createService();
    const { session, moderatorPlayerId } = service.createSession("Marta");

    service.startGame(session, moderatorPlayerId);

    expect(session.lobby.status).toBe("active");
  });
});
