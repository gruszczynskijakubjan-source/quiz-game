import { describe, expect, it } from "vitest";
import { GameSessionRegistry } from "../application/game-session-registry.js";
import { SqliteSessionStore } from "./sqlite-session-store.js";
import { SqliteSessionPersistence } from "./sqlite-session-persistence.js";

const LIMITS = { maxConcurrentSessions: 10, sessionIdleTimeoutMs: 60_000 };

function flushSaves(): Promise<void> {
  return new Promise((resolve) => setImmediate(resolve));
}

describe("saving games to the local database", () => {
  it("brings a session back, players, teams and scores included, after a restart", async () => {
    const store = new SqliteSessionStore(":memory:");
    const before = new GameSessionRegistry(LIMITS, new SqliteSessionPersistence(store));

    const session = before.createSession("ABCD");
    session.moderatorSecret = "SECRET-1";
    session.lobby.addPlayer("host", "Marta", "moderator");
    session.lobby.addPlayer("p1", "Kuba", "player");
    const team = session.lobby.createTeam("Drużyna A");
    session.lobby.assignPlayerTeam("p1", team.teamId);
    session.lobby.startGame();
    session.scoreBoard.addSystemPoints("p1", 3);
    session.abcdAnswers.set("p1", 2);
    session.buzzerQueue.register("p1", "Kuba", 1);
    before.persist("ABCD");
    await flushSaves();

    // A fresh registry is what a restarted server starts with.
    const after = new GameSessionRegistry(LIMITS, new SqliteSessionPersistence(store));
    const restored = after.getByCode("ABCD");

    expect(restored.moderatorSecret).toBe("SECRET-1");
    expect(restored.lobby.status).toBe("active");
    expect(restored.lobby.getPlayer("p1")).toMatchObject({
      displayName: "Kuba",
      teamId: team.teamId,
      connectionState: "disconnected",
    });
    expect(restored.scoreBoard.scoreForPlayer("p1").systemPoints).toBe(3);
    expect(restored.abcdAnswers.get("p1")).toBe(2);
    expect(restored.buzzerQueue.toSnapshot().map((entry) => entry.playerId)).toEqual(["p1"]);
  });

  it("knows nothing of a session that was never saved", () => {
    const registry = new GameSessionRegistry(
      LIMITS,
      new SqliteSessionPersistence(new SqliteSessionStore(":memory:")),
    );

    expect(registry.hasSession("ZZZZ")).toBe(false);
  });
});
