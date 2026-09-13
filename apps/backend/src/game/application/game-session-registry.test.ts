import { describe, expect, it } from "vitest";
import {
  GameSessionRegistry,
  SessionCapacityExceededError,
  UnknownSessionError,
} from "./game-session-registry.js";

const DEFAULT_LIMITS = { maxConcurrentSessions: 2, sessionIdleTimeoutMs: 1000 };

describe("GameSessionRegistry", () => {
  it("creates a session retrievable by its code", () => {
    const registry = new GameSessionRegistry(DEFAULT_LIMITS);

    const session = registry.createSession("R78Z");

    expect(registry.getByCode("R78Z")).toBe(session);
    expect(registry.hasSession("R78Z")).toBe(true);
  });

  it("throws for an unknown session code", () => {
    const registry = new GameSessionRegistry(DEFAULT_LIMITS);

    expect(() => registry.getByCode("GHOST")).toThrow(UnknownSessionError);
  });

  it("refuses to create beyond maxConcurrentSessions", () => {
    const registry = new GameSessionRegistry(DEFAULT_LIMITS);
    registry.createSession("AAAA");
    registry.createSession("BBBB");

    expect(() => registry.createSession("CCCC")).toThrow(SessionCapacityExceededError);
  });

  it("frees capacity once a session ends", () => {
    const registry = new GameSessionRegistry(DEFAULT_LIMITS);
    registry.createSession("AAAA");
    registry.createSession("BBBB");
    registry.endSession("AAAA");

    expect(() => registry.createSession("CCCC")).not.toThrow();
  });

  it("prunes a session idle past the timeout with no connected players", () => {
    const registry = new GameSessionRegistry({
      maxConcurrentSessions: 10,
      sessionIdleTimeoutMs: 1000,
    });
    const session = registry.createSession("R78Z");
    const startTime = session.lastActivityAt;

    const pruned = registry.pruneInactiveSessions(startTime + 1001);

    expect(pruned).toEqual(["R78Z"]);
    expect(registry.hasSession("R78Z")).toBe(false);
  });

  it("does not prune a session that still has connected players", () => {
    const registry = new GameSessionRegistry({
      maxConcurrentSessions: 10,
      sessionIdleTimeoutMs: 1000,
    });
    const session = registry.createSession("R78Z");
    session.connectedPlayerCount = 1;

    const pruned = registry.pruneInactiveSessions(session.lastActivityAt + 5000);

    expect(pruned).toEqual([]);
    expect(registry.hasSession("R78Z")).toBe(true);
  });

  it("does not prune a session that had recent activity", () => {
    const registry = new GameSessionRegistry({
      maxConcurrentSessions: 10,
      sessionIdleTimeoutMs: 1000,
    });
    const session = registry.createSession("R78Z");

    const pruned = registry.pruneInactiveSessions(session.lastActivityAt + 500);

    expect(pruned).toEqual([]);
  });
});
