import { afterAll, afterEach, beforeAll, describe, expect, it } from "vitest";
import { Test } from "@nestjs/testing";
import { NestFastifyApplication, FastifyAdapter } from "@nestjs/platform-fastify";
import { io, type Socket } from "socket.io-client";
import {
  GUESS_THE_PICTURE_GAME_MODE_ID,
  guessThePictureModeConfigSchema,
  type ActionResult,
  type CreateSessionResult,
  type GameEvent,
  type GuessThePictureAnswerKey,
  type JoinSessionResult,
  type Quiz,
  type RejoinSessionResult,
} from "@quiz-game/contracts";

/**
 * Integration coverage for the buzz -> moderator resolution -> scoring
 * loop, per docs/10-testing-strategy.md §2: a real NestJS app, a real
 * Socket.IO server, and real socket.io-client connections — not mocked at
 * the framework boundary, so this exercises the actual wire format.
 *
 * AppModule is imported dynamically inside beforeAll, after the required
 * env vars are set — a static top-level `import` is hoisted above any
 * top-level code in this file (ESM import hoisting), which would run
 * app.module.ts's ConfigModule.forRoot (and therefore env validation)
 * before we ever get a chance to set process.env below.
 */

const TEST_PORT = 3901;
const BACKEND_URL = `http://localhost:${TEST_PORT}/sessions`;

let app: NestFastifyApplication;
const openSockets: Socket[] = [];

beforeAll(async () => {
  process.env["DATABASE_URL"] ??= "postgresql://test:test@localhost:5432/test";
  process.env["RECONNECT_TOKEN_SECRET"] ??= "test-secret";

  const { AppModule } = await import("../../app.module.js");
  const moduleRef = await Test.createTestingModule({ imports: [AppModule] }).compile();
  app = moduleRef.createNestApplication<NestFastifyApplication>(new FastifyAdapter());
  await app.listen(TEST_PORT, "127.0.0.1");
});

afterAll(async () => {
  await app.close();
});

afterEach(() => {
  for (const socket of openSockets) {
    socket.disconnect();
  }
  openSockets.length = 0;
});

function connectClient(): Socket {
  const socket = io(BACKEND_URL, { transports: ["websocket"], forceNew: true });
  openSockets.push(socket);
  return socket;
}

function emitWithAck<TResult extends object>(
  socket: Socket,
  event: string,
  payload: object = {},
): Promise<ActionResult<TResult>> {
  return new Promise((resolve) => {
    socket.emit(event, payload, (result: ActionResult<TResult>) => resolve(result));
  });
}

function waitForEvent<TEvent extends GameEvent>(
  socket: Socket,
  type: TEvent["type"],
): Promise<TEvent> {
  return new Promise((resolve) => {
    socket.once(type as string, (event: unknown) => resolve(event as TEvent));
  });
}

function createPictureQuiz(revealMode: "timer" | "moderator"): Quiz {
  return {
    id: "picture-quiz-1",
    title: "Picture Round",
    rounds: [
      {
        id: "round-1",
        gameModeId: GUESS_THE_PICTURE_GAME_MODE_ID,
        orderIndex: 0,
        modeConfig: guessThePictureModeConfigSchema.parse({
          revealMode,
          revealDurationMs: 20_000,
          revealStepPercent: 25,
        }),
        questions: [
          {
            id: "pq1",
            orderIndex: 0,
            prompt: "Guess the picture",
            answerKey: {
              imageUrl: "https://example.com/picture.png",
              answer: "A lighthouse",
            } satisfies GuessThePictureAnswerKey,
          },
        ],
      },
    ],
  };
}

describe("SessionGateway (integration)", () => {
  it("lets a moderator create a session and a player join it", async () => {
    const hostSocket = connectClient();
    const created = await emitWithAck<CreateSessionResult>(hostSocket, "createSession", {
      displayName: "Marta",
    });

    expect(created.ok).toBe(true);
    if (!created.ok) return;

    const playerSocket = connectClient();
    const joined = await emitWithAck<JoinSessionResult>(playerSocket, "joinSession", {
      sessionCode: created.sessionCode,
      displayName: "Kuba",
    });

    expect(joined.ok).toBe(true);
    if (!joined.ok) return;
    expect(joined.lobby.players).toHaveLength(2);
  });

  it("runs the full buzz -> resolveBuzz -> score loop end to end", async () => {
    const hostSocket = connectClient();
    const created = await emitWithAck<CreateSessionResult>(hostSocket, "createSession", {
      displayName: "Marta",
    });
    if (!created.ok) throw new Error("createSession failed");

    const playerSocket = connectClient();
    const joined = await emitWithAck<JoinSessionResult>(playerSocket, "joinSession", {
      sessionCode: created.sessionCode,
      displayName: "Kuba",
    });
    if (!joined.ok) throw new Error("joinSession failed");

    const questionPresented = waitForEvent(hostSocket, "questionPresented");
    const startResult = await emitWithAck(hostSocket, "startGame");
    expect(startResult.ok).toBe(true);
    const presented = await questionPresented;
    expect(presented.type).toBe("questionPresented");

    const buzzResult = await emitWithAck<{ arrivalRank: number }>(playerSocket, "buzz");
    expect(buzzResult).toEqual({ ok: true, arrivalRank: 1 });

    const playerScoreUpdated = waitForEvent(hostSocket, "playerScoreUpdated");
    const resolveResult = await emitWithAck(hostSocket, "moderator.resolveBuzz", {
      playerId: joined.playerId,
      outcome: "correct",
    });

    expect(resolveResult.ok).toBe(true);
    const scoreEvent = await playerScoreUpdated;
    expect(scoreEvent).toMatchObject({
      type: "playerScoreUpdated",
      playerId: joined.playerId,
      systemPoints: 2,
    });
  });

  it("rejects a non-moderator trying to resolve a buzz", async () => {
    const hostSocket = connectClient();
    const created = await emitWithAck<CreateSessionResult>(hostSocket, "createSession", {
      displayName: "Marta",
    });
    if (!created.ok) throw new Error("createSession failed");

    const playerSocket = connectClient();
    const joined = await emitWithAck<JoinSessionResult>(playerSocket, "joinSession", {
      sessionCode: created.sessionCode,
      displayName: "Kuba",
    });
    if (!joined.ok) throw new Error("joinSession failed");

    await emitWithAck(hostSocket, "startGame");
    await emitWithAck(playerSocket, "buzz");

    const result = await emitWithAck(playerSocket, "moderator.resolveBuzz", {
      playerId: joined.playerId,
      outcome: "correct",
    });

    expect(result).toMatchObject({ ok: false, code: "UNAUTHORIZED_MODERATOR_ACTION" });
  });

  it("rejects joining a session that does not exist", async () => {
    const playerSocket = connectClient();

    const result = await emitWithAck(playerSocket, "joinSession", {
      sessionCode: "ZZZZ",
      displayName: "Kuba",
    });

    expect(result).toMatchObject({ ok: false, code: "UNKNOWN_SESSION" });
  });

  it("lets a player who lost their connection rejoin mid-question with full state", async () => {
    const hostSocket = connectClient();
    const created = await emitWithAck<CreateSessionResult>(hostSocket, "createSession", {
      displayName: "Marta",
    });
    if (!created.ok) throw new Error("createSession failed");

    const playerSocket = connectClient();
    const joined = await emitWithAck<JoinSessionResult>(playerSocket, "joinSession", {
      sessionCode: created.sessionCode,
      displayName: "Kuba",
    });
    if (!joined.ok) throw new Error("joinSession failed");

    await emitWithAck(hostSocket, "startGame");
    await emitWithAck<{ arrivalRank: number }>(playerSocket, "buzz");

    // Simulate a dropped connection: disconnect and reconnect on a fresh socket.
    playerSocket.disconnect();
    const reconnectedSocket = connectClient();

    const rejoined = await emitWithAck<RejoinSessionResult>(reconnectedSocket, "rejoinSession", {
      sessionCode: created.sessionCode,
      playerId: joined.playerId,
    });

    expect(rejoined.ok).toBe(true);
    if (!rejoined.ok) return;
    expect(rejoined.displayName).toBe("Kuba");
    expect(rejoined.role).toBe("player");
    expect(rejoined.currentQuestion?.phase).toBe("buzzInPhase");
    expect(rejoined.currentQuestion?.buzzerQueue).toHaveLength(1);
    expect(rejoined.currentQuestion?.buzzerQueue[0]).toMatchObject({ playerId: joined.playerId });
  });

  it("lets the moderator rejoin while still in the lobby, before the game starts", async () => {
    const hostSocket = connectClient();
    const created = await emitWithAck<CreateSessionResult>(hostSocket, "createSession", {
      displayName: "Marta",
    });
    if (!created.ok) throw new Error("createSession failed");

    hostSocket.disconnect();
    const reconnectedSocket = connectClient();

    const rejoined = await emitWithAck<RejoinSessionResult>(reconnectedSocket, "rejoinSession", {
      sessionCode: created.sessionCode,
      playerId: created.playerId,
    });

    expect(rejoined.ok).toBe(true);
    if (!rejoined.ok) return;
    expect(rejoined.role).toBe("moderator");
    expect(rejoined.lobby.status).toBe("lobby");
    expect(rejoined.currentQuestion).toBeNull();
  });

  it("rejects rejoining with a playerId that never joined this session", async () => {
    const hostSocket = connectClient();
    const created = await emitWithAck<CreateSessionResult>(hostSocket, "createSession", {
      displayName: "Marta",
    });
    if (!created.ok) throw new Error("createSession failed");

    const strangerSocket = connectClient();
    const result = await emitWithAck(strangerSocket, "rejoinSession", {
      sessionCode: created.sessionCode,
      playerId: "not-a-real-player-id",
    });

    expect(result).toMatchObject({ ok: false, code: "UNKNOWN_PLAYER" });
  });

  it("runs the guess-the-picture loop end to end in moderator-driven reveal mode", async () => {
    const hostSocket = connectClient();
    const created = await emitWithAck<CreateSessionResult>(hostSocket, "createSession", {
      displayName: "Marta",
      quiz: createPictureQuiz("moderator"),
    });
    if (!created.ok) throw new Error("createSession failed");

    const playerSocket = connectClient();
    const joined = await emitWithAck<JoinSessionResult>(playerSocket, "joinSession", {
      sessionCode: created.sessionCode,
      displayName: "Kuba",
    });
    if (!joined.ok) throw new Error("joinSession failed");

    const pictureQuestionPresented = waitForEvent(hostSocket, "pictureQuestionPresented");
    const startResult = await emitWithAck(hostSocket, "startGame");
    expect(startResult.ok).toBe(true);
    const presented = await pictureQuestionPresented;
    expect(presented).toMatchObject({
      type: "pictureQuestionPresented",
      imageUrl: "https://example.com/picture.png",
      revealMode: "moderator",
      revealStepPercent: 25,
    });
    expect(presented).not.toHaveProperty("revealStartEpochMs");

    const revealChanged = waitForEvent(hostSocket, "pictureRevealChanged");
    const revealResult = await emitWithAck<{ revealPercent: number }>(
      hostSocket,
      "moderator.revealMore",
    );
    expect(revealResult).toEqual({ ok: true, revealPercent: 25 });
    const revealEvent = await revealChanged;
    expect(revealEvent).toMatchObject({ type: "pictureRevealChanged", revealPercent: 25 });

    const buzzResult = await emitWithAck<{ arrivalRank: number }>(playerSocket, "buzz");
    expect(buzzResult).toEqual({ ok: true, arrivalRank: 1 });

    const playerScoreUpdated = waitForEvent(hostSocket, "playerScoreUpdated");
    const resolveResult = await emitWithAck(hostSocket, "moderator.resolveBuzz", {
      playerId: joined.playerId,
      outcome: "correct",
    });
    expect(resolveResult.ok).toBe(true);
    const scoreEvent = await playerScoreUpdated;
    expect(scoreEvent).toMatchObject({ type: "playerScoreUpdated", playerId: joined.playerId });
  });

  it("includes a revealStartEpochMs for timer-driven reveal mode", async () => {
    const hostSocket = connectClient();
    const created = await emitWithAck<CreateSessionResult>(hostSocket, "createSession", {
      displayName: "Marta",
      quiz: createPictureQuiz("timer"),
    });
    if (!created.ok) throw new Error("createSession failed");

    const pictureQuestionPresented = waitForEvent(hostSocket, "pictureQuestionPresented");
    await emitWithAck(hostSocket, "startGame");
    const presented = await pictureQuestionPresented;

    expect(presented).toMatchObject({ revealMode: "timer", revealDurationMs: 20_000 });
    expect(presented).toHaveProperty("revealStartEpochMs");
  });

  it("rejects a non-moderator trying to reveal more of the picture", async () => {
    const hostSocket = connectClient();
    const created = await emitWithAck<CreateSessionResult>(hostSocket, "createSession", {
      displayName: "Marta",
      quiz: createPictureQuiz("moderator"),
    });
    if (!created.ok) throw new Error("createSession failed");

    const playerSocket = connectClient();
    await emitWithAck<JoinSessionResult>(playerSocket, "joinSession", {
      sessionCode: created.sessionCode,
      displayName: "Kuba",
    });

    await emitWithAck(hostSocket, "startGame");
    const result = await emitWithAck(playerSocket, "moderator.revealMore");

    expect(result).toMatchObject({ ok: false, code: "UNAUTHORIZED_MODERATOR_ACTION" });
  });

  it("lets a player leave and immediately host a brand new session on the same socket", async () => {
    const socket = connectClient();
    const firstSession = await emitWithAck<CreateSessionResult>(socket, "createSession", {
      displayName: "Marta",
    });
    if (!firstSession.ok) throw new Error("createSession failed");

    const leaveResult = await emitWithAck(socket, "leaveSession");
    expect(leaveResult.ok).toBe(true);

    const secondSession = await emitWithAck<CreateSessionResult>(socket, "createSession", {
      displayName: "Marta",
    });

    expect(secondSession.ok).toBe(true);
    if (!secondSession.ok) return;
    expect(secondSession.sessionCode).not.toBe(firstSession.sessionCode);
  });

  it("marks a player who left as disconnected for others still in the session", async () => {
    const hostSocket = connectClient();
    const created = await emitWithAck<CreateSessionResult>(hostSocket, "createSession", {
      displayName: "Marta",
    });
    if (!created.ok) throw new Error("createSession failed");

    const playerSocket = connectClient();
    const joined = await emitWithAck<JoinSessionResult>(playerSocket, "joinSession", {
      sessionCode: created.sessionCode,
      displayName: "Kuba",
    });
    if (!joined.ok) throw new Error("joinSession failed");

    const lobbyUpdated = new Promise<{
      lobby: { players: Array<{ playerId: string; connectionState: string }> };
    }>((resolve) => {
      hostSocket.once("lobbyUpdated", resolve);
    });
    await emitWithAck(playerSocket, "leaveSession");
    const event = await lobbyUpdated;

    const kuba = event.lobby.players.find((player) => player.playerId === joined.playerId);
    expect(kuba?.connectionState).toBe("disconnected");
  });
});
