import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import type { Server } from "socket.io";
import type { GameEvent } from "@quiz-game/contracts";
import { GameSessionRegistry } from "./game-session-registry.js";
import { SessionLifecycleService } from "./session-lifecycle.service.js";
import { RoundOrchestratorService } from "./round-orchestrator.service.js";
import { PictureRevealOrchestratorService } from "./picture-reveal-orchestrator.service.js";
import { FamiliadaOrchestratorService } from "./familiada-orchestrator.service.js";
import { MusicPlaybackOrchestratorService } from "./music-playback-orchestrator.service.js";
import { TimeoutSchedulerService } from "./timeout-scheduler.service.js";
import { SessionGateway } from "./session.gateway.js";

/**
 * Exercises the auto-open-ABCD / auto-close-ABCD timeout behavior
 * (docs/00-assumptions.md §3.5) directly against SessionGateway, using fake
 * timers. Deliberately bypasses the real Socket.IO server (unlike
 * session.gateway.integration.test.ts) because faking global timers
 * alongside Socket.IO's own internal ping/pong timers is a recipe for a
 * flaky suite — a stub `server.to(...).emit(...)` and a bare socket data
 * object are enough to exercise the gateway's real phase/timeout logic.
 */

interface EmittedEvent {
  readonly room: string;
  readonly event: string;
  readonly payload: GameEvent;
}

function createGatewayHarness(): {
  gateway: SessionGateway;
  emitted: EmittedEvent[];
  createSocket: () => { data: Record<string, unknown>; join: () => Promise<void> };
} {
  const emitted: EmittedEvent[] = [];
  const fakeServer = {
    to: (room: string) => ({
      emit: (event: string, payload: GameEvent) => {
        emitted.push({ room, event, payload });
      },
    }),
  } as unknown as Server;

  const registry = new GameSessionRegistry({
    maxConcurrentSessions: 200,
    sessionIdleTimeoutMs: 60_000,
  });
  const lifecycle = new SessionLifecycleService(registry, { maxPlayersPerSession: 40 });
  const orchestrator = new RoundOrchestratorService();
  const pictureOrchestrator = new PictureRevealOrchestratorService();
  const familiadaOrchestrator = new FamiliadaOrchestratorService();
  const scheduler = new TimeoutSchedulerService();

  const gateway = new SessionGateway(
    registry,
    lifecycle,
    orchestrator,
    pictureOrchestrator,
    familiadaOrchestrator,
    scheduler,
    new MusicPlaybackOrchestratorService(),
  );
  (gateway as unknown as { server: Server }).server = fakeServer;

  return {
    gateway,
    emitted,
    createSocket: () => ({ data: {}, join: () => Promise.resolve() }),
  };
}

function questionStateEvents(
  emitted: EmittedEvent[],
): Array<Extract<GameEvent, { type: "questionStateChanged" }>> {
  return emitted
    .filter((entry) => entry.event === "questionStateChanged")
    .map((entry) => entry.payload as Extract<GameEvent, { type: "questionStateChanged" }>);
}

beforeEach(() => {
  vi.useFakeTimers();
});

afterEach(() => {
  vi.useRealTimers();
});

describe("SessionGateway auto-timeout behavior", () => {
  it("auto-opens ABCD after the buzz-in timeout if nobody buzzed in", () => {
    const { gateway, emitted, createSocket } = createGatewayHarness();
    const hostSocket = createSocket();

    gateway.handleCreateSession({ displayName: "Marta" }, hostSocket as never);
    gateway.handleStartGame(hostSocket as never);

    // The demo round's buzzInTimeoutMs is 15s — see domain/demo-round.ts.
    vi.advanceTimersByTime(15_000);

    const phases = questionStateEvents(emitted).map((event) => event.phase);
    expect(phases).toContain("abcdPhase");
  });

  it("includes a phaseDeadlineEpochMs so clients can render a countdown", () => {
    const { gateway, emitted, createSocket } = createGatewayHarness();
    const hostSocket = createSocket();

    gateway.handleCreateSession({ displayName: "Marta" }, hostSocket as never);
    gateway.handleStartGame(hostSocket as never);

    const initialState = questionStateEvents(emitted)[0];
    expect(initialState?.phaseDeadlineEpochMs).toBeDefined();
  });

  it("does not auto-open ABCD if a player already buzzed in", () => {
    const { gateway, emitted, createSocket } = createGatewayHarness();
    const hostSocket = createSocket();
    const playerSocket = createSocket();

    const created = gateway.handleCreateSession({ displayName: "Marta" }, hostSocket as never);
    if (!created.ok) throw new Error("createSession failed");

    const joined = gateway.handleJoinSession(
      { sessionCode: created.sessionCode, displayName: "Kuba" },
      playerSocket as never,
    );
    if (!joined.ok) throw new Error("joinSession failed");

    gateway.handleStartGame(hostSocket as never);
    gateway.handleBuzz(playerSocket as never);
    vi.advanceTimersByTime(15_000);

    const phases = questionStateEvents(emitted).map((event) => event.phase);
    expect(phases).not.toContain("abcdPhase");
  });

  it("auto-closes the question after the ABCD timeout elapses", () => {
    const { gateway, emitted, createSocket } = createGatewayHarness();
    const hostSocket = createSocket();

    gateway.handleCreateSession({ displayName: "Marta" }, hostSocket as never);
    gateway.handleStartGame(hostSocket as never);
    vi.advanceTimersByTime(15_000); // opens ABCD

    // The demo round's abcdTimeoutMs is 20s.
    vi.advanceTimersByTime(20_000);

    const phases = questionStateEvents(emitted).map((event) => event.phase);
    expect(phases.at(-1)).toBe("closed");
  });

  it("a manual moderator.advancePhase call cancels the pending auto-open timer", () => {
    const { gateway, emitted, createSocket } = createGatewayHarness();
    const hostSocket = createSocket();

    const created = gateway.handleCreateSession({ displayName: "Marta" }, hostSocket as never);
    if (!created.ok) throw new Error("createSession failed");

    gateway.handleStartGame(hostSocket as never);
    gateway.handleAdvancePhase({ targetPhase: "abcdPhase" }, hostSocket as never);
    const abcdPhaseCount = questionStateEvents(emitted).filter(
      (event) => event.phase === "abcdPhase",
    ).length;

    // If the auto-timer had not been cancelled, it would fire here too,
    // emitting a second (redundant) abcdPhase transition attempt.
    vi.advanceTimersByTime(15_000);

    const abcdPhaseCountAfter = questionStateEvents(emitted).filter(
      (event) => event.phase === "abcdPhase",
    ).length;
    expect(abcdPhaseCountAfter).toBe(abcdPhaseCount);
  });

  it("re-arms the running buzz-in timer immediately with the new duration", () => {
    const { gateway, emitted, createSocket } = createGatewayHarness();
    const hostSocket = createSocket();

    gateway.handleCreateSession({ displayName: "Marta" }, hostSocket as never);
    gateway.handleStartGame(hostSocket as never);

    // Shorten the buzz-in timeout to 5s mid-question; the original 15s
    // timer must not be the one that fires.
    gateway.handleUpdateTimerSettings(
      { buzzInTimeoutMs: 5_000, scope: "allQuestions" },
      hostSocket as never,
    );
    vi.advanceTimersByTime(5_000);

    const phases = questionStateEvents(emitted).map((event) => event.phase);
    expect(phases).toContain("abcdPhase");
  });

  it("turning off auto-open immediately cancels the running buzz-in timer", () => {
    const { gateway, emitted, createSocket } = createGatewayHarness();
    const hostSocket = createSocket();

    gateway.handleCreateSession({ displayName: "Marta" }, hostSocket as never);
    gateway.handleStartGame(hostSocket as never);

    gateway.handleUpdateTimerSettings(
      { abcdOpensAutomatically: false, scope: "allQuestions" },
      hostSocket as never,
    );
    vi.advanceTimersByTime(15_000);

    const phases = questionStateEvents(emitted).map((event) => event.phase);
    expect(phases).not.toContain("abcdPhase");
  });

  it("a current-question-only timer change does not carry over to the next question", () => {
    const { gateway, emitted, createSocket } = createGatewayHarness();
    const hostSocket = createSocket();

    gateway.handleCreateSession({ displayName: "Marta" }, hostSocket as never);
    gateway.handleStartGame(hostSocket as never);
    gateway.handleUpdateTimerSettings(
      { abcdOpensAutomatically: false, scope: "currentQuestion" },
      hostSocket as never,
    );

    gateway.handleAdvancePhase({ targetPhase: "closed" }, hostSocket as never);
    gateway.handleNextQuestion(hostSocket as never);
    emitted.length = 0;

    // The demo round's own auto-open (15s) should apply again on question 2.
    vi.advanceTimersByTime(15_000);

    const phases = questionStateEvents(emitted).map((event) => event.phase);
    expect(phases).toContain("abcdPhase");
  });

  it("turning off auto-close keeps ABCD open past its usual timeout", () => {
    const { gateway, emitted, createSocket } = createGatewayHarness();
    const hostSocket = createSocket();

    gateway.handleCreateSession({ displayName: "Marta" }, hostSocket as never);
    gateway.handleStartGame(hostSocket as never);
    gateway.handleUpdateTimerSettings(
      { abcdClosesAutomatically: false, scope: "allQuestions" },
      hostSocket as never,
    );
    gateway.handleAdvancePhase({ targetPhase: "abcdPhase" }, hostSocket as never);
    emitted.length = 0;

    // The demo round's abcdTimeoutMs is 20s — it must not auto-close here.
    vi.advanceTimersByTime(20_000);

    const phases = questionStateEvents(emitted).map((event) => event.phase);
    expect(phases).not.toContain("closed");
  });

  it("disabling both auto-open and auto-close never sets a phase deadline", () => {
    const { gateway, emitted, createSocket } = createGatewayHarness();
    const hostSocket = createSocket();

    gateway.handleCreateSession({ displayName: "Marta" }, hostSocket as never);
    gateway.handleUpdateTimerSettings(
      { abcdOpensAutomatically: false, abcdClosesAutomatically: false },
      hostSocket as never,
    );
    gateway.handleStartGame(hostSocket as never);
    gateway.handleAdvancePhase({ targetPhase: "abcdPhase" }, hostSocket as never);

    const deadlines = questionStateEvents(emitted).map((event) => event.phaseDeadlineEpochMs);
    expect(deadlines.every((deadline) => deadline === undefined)).toBe(true);
  });

  it("re-arms the running ABCD timer immediately when auto-close is turned back on", () => {
    const { gateway, emitted, createSocket } = createGatewayHarness();
    const hostSocket = createSocket();

    gateway.handleCreateSession({ displayName: "Marta" }, hostSocket as never);
    gateway.handleStartGame(hostSocket as never);
    gateway.handleAdvancePhase({ targetPhase: "abcdPhase" }, hostSocket as never);
    gateway.handleUpdateTimerSettings(
      { abcdClosesAutomatically: false, scope: "allQuestions" },
      hostSocket as never,
    );
    emitted.length = 0;

    gateway.handleUpdateTimerSettings(
      { abcdClosesAutomatically: true, abcdTimeoutMs: 5_000, scope: "allQuestions" },
      hostSocket as never,
    );
    vi.advanceTimersByTime(5_000);

    const phases = questionStateEvents(emitted).map((event) => event.phase);
    expect(phases).toContain("closed");
  });

  it("lets the moderator stage timer settings before the game starts", () => {
    const { gateway, emitted, createSocket } = createGatewayHarness();
    const hostSocket = createSocket();

    const created = gateway.handleCreateSession({ displayName: "Marta" }, hostSocket as never);
    if (!created.ok) throw new Error("createSession failed");

    gateway.handleUpdateTimerSettings(
      { buzzInTimeoutMs: 3_000, abcdOpensAutomatically: true },
      hostSocket as never,
    );
    gateway.handleStartGame(hostSocket as never);
    emitted.length = 0;

    vi.advanceTimersByTime(3_000);

    const phases = questionStateEvents(emitted).map((event) => event.phase);
    expect(phases).toContain("abcdPhase");
  });
});
