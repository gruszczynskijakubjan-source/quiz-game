import { afterAll, afterEach, beforeAll, describe, expect, it } from "vitest";
import { Test } from "@nestjs/testing";
import { NestFastifyApplication, FastifyAdapter } from "@nestjs/platform-fastify";
import { io, type Socket } from "socket.io-client";
import {
  CLASSIC_QUIZ_GAME_MODE_ID,
  FAMILIADA_GAME_MODE_ID,
  GUESS_THE_PICTURE_GAME_MODE_ID,
  classicQuizModeConfigSchema,
  familiadaModeConfigSchema,
  guessThePictureModeConfigSchema,
  type ActionResult,
  type ClassicQuizAnswerKey,
  type CreateSessionResult,
  type FamiliadaAnswerKey,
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

function createMusicQuiz(): Quiz {
  return {
    id: "music-quiz-1",
    title: "Music Round",
    rounds: [
      {
        id: "music-round-1",
        gameModeId: "guess-the-music",
        orderIndex: 0,
        modeConfig: { clipDurationMs: 20_000, playOn: "moderator" },
        questions: [
          {
            id: "mq1",
            orderIndex: 0,
            prompt: "Guess the tune",
            answerKey: {
              audioUrl: "https://example.com/beethoven-fifth.ogg",
              startSeconds: 12,
              answer: "Beethoven, V Symfonia",
            },
          },
        ],
      },
    ],
  };
}

function createFamiliadaQuiz(): Quiz {
  return {
    id: "familiada-quiz-1",
    title: "Familiada Round",
    rounds: [
      {
        id: "familiada-round-1",
        gameModeId: FAMILIADA_GAME_MODE_ID,
        orderIndex: 0,
        modeConfig: familiadaModeConfigSchema.parse({ buzzInTimeoutMs: 15_000 }),
        questions: [
          {
            id: "fq1",
            orderIndex: 0,
            prompt: "Name something you find in a kitchen",
            answerKey: {
              answers: [
                { text: "Stove", points: 40 },
                { text: "Fridge", points: 30 },
                { text: "Sink", points: 20 },
                { text: "Table", points: 10 },
              ],
            } satisfies FamiliadaAnswerKey,
          },
        ],
      },
    ],
  };
}

function createMixedModeQuiz(): Quiz {
  return {
    id: "mixed-quiz-1",
    title: "Mixed Modes",
    rounds: [
      {
        id: "round-classic",
        gameModeId: CLASSIC_QUIZ_GAME_MODE_ID,
        orderIndex: 0,
        modeConfig: classicQuizModeConfigSchema.parse({}),
        questions: [
          {
            id: "cq1",
            orderIndex: 0,
            prompt: "2 + 2?",
            answerKey: {
              options: ["3", "4"],
              correctOptionIndex: 1,
            } satisfies ClassicQuizAnswerKey,
          },
        ],
      },
      {
        id: "round-picture",
        gameModeId: GUESS_THE_PICTURE_GAME_MODE_ID,
        orderIndex: 1,
        modeConfig: guessThePictureModeConfigSchema.parse({ revealMode: "moderator" }),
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

  it("puts the moderator back in their seat with the host code, from a fresh connection", async () => {
    const hostSocket = connectClient();
    const created = await emitWithAck<CreateSessionResult>(hostSocket, "createSession", {
      displayName: "Marta",
    });
    if (!created.ok) throw new Error("createSession failed");
    expect(created.moderatorSecret).toMatch(/^[A-Z0-9]{4}-[A-Z0-9]{4}$/);

    // The browser was closed: a new connection with no playerId at all.
    const returningSocket = connectClient();

    const wrongCode = await emitWithAck<RejoinSessionResult>(returningSocket, "rejoinSession", {
      sessionCode: created.sessionCode,
      moderatorSecret: "AAAA-AAAA",
    });
    expect(wrongCode.ok).toBe(false);

    // Typed carelessly — lower case, no dash — it still has to match.
    const reclaimed = await emitWithAck<RejoinSessionResult>(returningSocket, "rejoinSession", {
      sessionCode: created.sessionCode,
      moderatorSecret: created.moderatorSecret.toLowerCase().replace("-", " "),
    });
    if (!reclaimed.ok) throw new Error("reclaim failed");
    expect(reclaimed.role).toBe("moderator");
    expect(reclaimed.playerId).toBe(created.playerId);
    expect(reclaimed.moderatorSecret).toBe(created.moderatorSecret);
  });

  it("never sends the host code to a player who rejoins", async () => {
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

    const rejoined = await emitWithAck<RejoinSessionResult>(connectClient(), "rejoinSession", {
      sessionCode: created.sessionCode,
      playerId: joined.playerId,
    });
    if (!rejoined.ok) throw new Error("rejoin failed");
    expect(rejoined.moderatorSecret).toBeNull();
  });

  it("refuses an observer's buzz and lets one join a session already in progress", async () => {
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

    // A latecomer can still join as a player, as well as an observer.
    const latePlayer = await emitWithAck<JoinSessionResult>(connectClient(), "joinSession", {
      sessionCode: created.sessionCode,
      displayName: "Spóźniony",
    });
    expect(latePlayer.ok).toBe(true);

    const observerSocket = connectClient();
    const observer = await emitWithAck<JoinSessionResult>(observerSocket, "joinSession", {
      sessionCode: created.sessionCode,
      displayName: "Widz",
      asObserver: true,
    });
    if (!observer.ok) throw new Error("observer joinSession failed");
    expect(
      observer.lobby.players.find((player) => player.playerId === observer.playerId)?.role,
    ).toBe("observer");

    // Hiding the buzzer is not the same as refusing the buzz.
    const observerBuzz = await emitWithAck(observerSocket, "buzz");
    expect(observerBuzz.ok).toBe(false);
  });

  it("plays a music fragment, keeps its address from players, and stops it while someone answers", async () => {
    const hostSocket = connectClient();
    const created = await emitWithAck<CreateSessionResult>(hostSocket, "createSession", {
      displayName: "Marta",
      quiz: createMusicQuiz(),
    });
    if (!created.ok) throw new Error("createSession failed");

    const playerSocket = connectClient();
    const joined = await emitWithAck<JoinSessionResult>(playerSocket, "joinSession", {
      sessionCode: created.sessionCode,
      displayName: "Kuba",
    });
    if (!joined.ok) throw new Error("joinSession failed");

    const hostPresented = waitForEvent(hostSocket, "musicQuestionPresented");
    const playerPresented = waitForEvent(playerSocket, "musicQuestionPresented");
    const answer = waitForEvent(hostSocket, "moderatorAnswerRevealed");
    await emitWithAck(hostSocket, "startGame");

    expect(await hostPresented).toMatchObject({
      audioUrl: "https://example.com/beethoven-fifth.ogg",
      startSeconds: 12,
      clipDurationMs: 20_000,
    });
    const forPlayer = (await playerPresented) as {
      audioUrl: string | null;
      playbackStartEpochMs: number | null;
    };
    expect(forPlayer.audioUrl).toBeNull();
    expect(typeof forPlayer.playbackStartEpochMs).toBe("number");
    expect(await answer).toMatchObject({ answerText: "Beethoven, V Symfonia" });

    const paused = waitForEvent(hostSocket, "musicPlaybackChanged");
    await emitWithAck(playerSocket, "buzz");
    expect(await paused).toMatchObject({ playbackStartEpochMs: null });

    const resumed = waitForEvent(hostSocket, "musicPlaybackChanged");
    await emitWithAck(hostSocket, "moderator.resolveBuzz", {
      playerId: joined.playerId,
      outcome: "incorrect",
    });
    const resumedEvent = (await resumed) as { playbackStartEpochMs: number | null };
    expect(typeof resumedEvent.playbackStartEpochMs).toBe("number");

    const stopped = waitForEvent(hostSocket, "musicPlaybackChanged");
    const pause = await emitWithAck(hostSocket, "moderator.musicPlayback", { action: "pause" });
    expect(pause.ok).toBe(true);
    expect(await stopped).toMatchObject({ playbackStartEpochMs: null });

    const playerTry = await emitWithAck(playerSocket, "moderator.musicPlayback", {
      action: "play",
    });
    expect(playerTry.ok).toBe(false);
  });

  it("takes a rejected player out of the question and reopens the buzzer once nobody is left", async () => {
    const hostSocket = connectClient();
    const created = await emitWithAck<CreateSessionResult>(hostSocket, "createSession", {
      displayName: "Marta",
    });
    if (!created.ok) throw new Error("createSession failed");

    const firstSocket = connectClient();
    const first = await emitWithAck<JoinSessionResult>(firstSocket, "joinSession", {
      sessionCode: created.sessionCode,
      displayName: "Kuba",
    });
    if (!first.ok) throw new Error("joinSession failed");

    const secondSocket = connectClient();
    const second = await emitWithAck<JoinSessionResult>(secondSocket, "joinSession", {
      sessionCode: created.sessionCode,
      displayName: "Ola",
    });
    if (!second.ok) throw new Error("joinSession failed");

    await emitWithAck(hostSocket, "startGame");
    await emitWithAck(firstSocket, "buzz");
    await emitWithAck(secondSocket, "buzz");

    // Rejecting the first leaves the second up next, still in resolution.
    const queueAfterFirst = waitForEvent(hostSocket, "buzzerQueueUpdated");
    await emitWithAck(hostSocket, "moderator.resolveBuzz", {
      playerId: first.playerId,
      outcome: "incorrect",
    });
    const afterFirst = (await queueAfterFirst) as {
      entries: ReadonlyArray<{ playerId: string }>;
      rejectedPlayerIds: ReadonlyArray<string>;
    };
    expect(afterFirst.entries.map((entry) => entry.playerId)).toEqual([second.playerId]);
    expect(afterFirst.rejectedPlayerIds).toEqual([first.playerId]);

    // Rejecting the last one opens the buzzer again rather than leaving the
    // question stuck in resolution.
    const reopened = new Promise<{ phase: string }>((resolve) => {
      hostSocket.on("questionStateChanged", (event: { phase: string }) => {
        if (event.phase === "buzzInPhase") resolve(event);
      });
    });
    await emitWithAck(hostSocket, "moderator.resolveBuzz", {
      playerId: second.playerId,
      outcome: "incorrect",
    });
    expect((await reopened).phase).toBe("buzzInPhase");

    // A rejected player is out for the rest of the question.
    const secondTry = await emitWithAck(firstSocket, "buzz");
    expect(secondTry.ok).toBe(false);
  });

  it("pauses a timed picture reveal while someone answers and resumes it after a rejection", async () => {
    const hostSocket = connectClient();
    const created = await emitWithAck<CreateSessionResult>(hostSocket, "createSession", {
      displayName: "Marta",
      quiz: createPictureQuiz("timer"),
    });
    if (!created.ok) throw new Error("createSession failed");

    const playerSocket = connectClient();
    const joined = await emitWithAck<JoinSessionResult>(playerSocket, "joinSession", {
      sessionCode: created.sessionCode,
      displayName: "Kuba",
    });
    if (!joined.ok) throw new Error("joinSession failed");

    await emitWithAck(hostSocket, "startGame");

    const paused = waitForEvent(hostSocket, "pictureRevealChanged");
    await emitWithAck(playerSocket, "buzz");
    expect(await paused).toMatchObject({ revealStartEpochMs: null });

    const resumed = waitForEvent(hostSocket, "pictureRevealChanged");
    await emitWithAck(hostSocket, "moderator.resolveBuzz", {
      playerId: joined.playerId,
      outcome: "incorrect",
    });
    const resumedEvent = (await resumed) as { revealStartEpochMs: number | null };
    expect(typeof resumedEvent.revealStartEpochMs).toBe("number");
  });

  it("sends the answer to the moderator only, and lets anyone peek at a session's theme", async () => {
    const hostSocket = connectClient();
    const created = await emitWithAck<CreateSessionResult>(hostSocket, "createSession", {
      displayName: "Marta",
      quiz: createPictureQuiz("moderator"),
    });
    if (!created.ok) throw new Error("createSession failed");

    const peekSocket = connectClient();
    const peeked = await emitWithAck<{ theme: { id: string }; opensWithFamiliada: boolean }>(
      peekSocket,
      "peekSession",
      { sessionCode: created.sessionCode.toLowerCase() },
    );
    expect(peeked).toMatchObject({ ok: true, opensWithFamiliada: false });

    const playerSocket = connectClient();
    const joined = await emitWithAck<JoinSessionResult>(playerSocket, "joinSession", {
      sessionCode: created.sessionCode,
      displayName: "Kuba",
    });
    if (!joined.ok) throw new Error("joinSession failed");

    let playerSawAnswer = false;
    playerSocket.on("moderatorAnswerRevealed", () => {
      playerSawAnswer = true;
    });

    const answer = waitForEvent(hostSocket, "moderatorAnswerRevealed");
    await emitWithAck(hostSocket, "startGame");
    expect(await answer).toMatchObject({ answerText: "A lighthouse" });

    // Give the player's socket a moment to have received it, if it were sent.
    await new Promise((resolve) => setTimeout(resolve, 100));
    expect(playerSawAnswer).toBe(false);
  });

  it("takes a point from a player, and their team, for a wrong spoken answer", async () => {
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

    const penalty = waitForEvent(hostSocket, "playerScoreUpdated");
    await emitWithAck(hostSocket, "moderator.resolveBuzz", {
      playerId: joined.playerId,
      outcome: "incorrect",
    });
    expect(await penalty).toMatchObject({ playerId: joined.playerId, systemPoints: -1 });

    // One go per question.
    const again = await emitWithAck(playerSocket, "buzz");
    expect(again.ok).toBe(false);
  });

  it("takes one ABCD answer per player, shows the moderator every pick, and reveals the answer on close", async () => {
    const hostSocket = connectClient();
    const created = await emitWithAck<CreateSessionResult>(hostSocket, "createSession", {
      displayName: "Marta",
    });
    if (!created.ok) throw new Error("createSession failed");

    const firstSocket = connectClient();
    const first = await emitWithAck<JoinSessionResult>(firstSocket, "joinSession", {
      sessionCode: created.sessionCode,
      displayName: "Kuba",
    });
    if (!first.ok) throw new Error("joinSession failed");

    const secondSocket = connectClient();
    const second = await emitWithAck<JoinSessionResult>(secondSocket, "joinSession", {
      sessionCode: created.sessionCode,
      displayName: "Ola",
    });
    if (!second.ok) throw new Error("joinSession failed");

    let playerSawPicks = false;
    firstSocket.on("abcdAnswersUpdated", () => {
      playerSawPicks = true;
    });

    await emitWithAck(hostSocket, "startGame");
    await emitWithAck(hostSocket, "moderator.advancePhase", { targetPhase: "abcdPhase" });

    const firstPick = waitForEvent(hostSocket, "abcdAnswersUpdated");
    await emitWithAck(firstSocket, "answerAbcd", { selectedOptionIndex: 0 });
    expect(await firstPick).toMatchObject({
      answers: [{ playerId: first.playerId, playerDisplayName: "Kuba", selectedOptionIndex: 0 }],
      playerCount: 2,
      allAnswered: false,
    });

    const changeMind = await emitWithAck(firstSocket, "answerAbcd", { selectedOptionIndex: 1 });
    expect(changeMind).toMatchObject({ ok: false, code: "ALREADY_ANSWERED" });

    const everyone = waitForEvent(hostSocket, "abcdAnswersUpdated");
    await emitWithAck(secondSocket, "answerAbcd", { selectedOptionIndex: 1 });
    expect(await everyone).toMatchObject({ allAnswered: true });

    const revealed = waitForEvent(secondSocket, "answerRevealed");
    await emitWithAck(hostSocket, "moderator.advancePhase", { targetPhase: "closed" });
    const answer = (await revealed) as { answerText: string; correctOptionIndex: number | null };
    expect(answer.answerText.length).toBeGreaterThan(0);
    expect(typeof answer.correctOptionIndex).toBe("number");

    await new Promise((resolve) => setTimeout(resolve, 50));
    expect(playerSawPicks).toBe(false);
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

  it("refuses a name already taken in the session, and one that is too long", async () => {
    const hostSocket = connectClient();
    const created = await emitWithAck<CreateSessionResult>(hostSocket, "createSession", {
      displayName: "Marta",
    });
    if (!created.ok) throw new Error("createSession failed");

    const duplicate = await emitWithAck<JoinSessionResult>(connectClient(), "joinSession", {
      sessionCode: created.sessionCode,
      displayName: "marta",
    });
    expect(duplicate).toMatchObject({ ok: false, code: "DISPLAY_NAME_TAKEN" });

    const tooLong = await emitWithAck<JoinSessionResult>(connectClient(), "joinSession", {
      sessionCode: created.sessionCode,
      displayName: "x".repeat(21),
    });
    expect(tooLong).toMatchObject({ ok: false, code: "INVALID_PAYLOAD" });
  });

  it("lets the moderator remove a player, who is told and can no longer play", async () => {
    const hostSocket = connectClient();
    const created = await emitWithAck<CreateSessionResult>(hostSocket, "createSession", {
      displayName: "Marta",
    });
    if (!created.ok) throw new Error("createSession failed");

    const intruderSocket = connectClient();
    const intruder = await emitWithAck<JoinSessionResult>(intruderSocket, "joinSession", {
      sessionCode: created.sessionCode,
      displayName: "Intruz",
    });
    if (!intruder.ok) throw new Error("joinSession failed");

    const notice = new Promise<{ playerId: string }>((resolve) => {
      intruderSocket.once("playerKicked", resolve);
    });
    const byPlayer = await emitWithAck(intruderSocket, "moderator.kickPlayer", {
      playerId: created.playerId,
    });
    expect(byPlayer.ok).toBe(false);

    const kicked = await emitWithAck(hostSocket, "moderator.kickPlayer", {
      playerId: intruder.playerId,
    });
    expect(kicked.ok).toBe(true);
    expect(await notice).toMatchObject({ playerId: intruder.playerId });

    await emitWithAck(hostSocket, "startGame");
    const buzz = await emitWithAck(intruderSocket, "buzz");
    expect(buzz).toMatchObject({ ok: false, code: "UNKNOWN_PLAYER" });
  });

  it("puts the moderator's countdown on every screen, including one that joins later", async () => {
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

    const refused = await emitWithAck(playerSocket, "moderator.setCountdown", {
      durationMs: 30_000,
    });
    expect(refused.ok).toBe(false);

    const started = waitForEvent(playerSocket, "moderatorCountdownChanged");
    await emitWithAck(hostSocket, "moderator.setCountdown", { durationMs: 30_000 });
    expect(await started).toMatchObject({ durationMs: 30_000 });

    const rejoined = await emitWithAck<RejoinSessionResult>(connectClient(), "rejoinSession", {
      sessionCode: created.sessionCode,
      playerId: joined.playerId,
    });
    if (!rejoined.ok) throw new Error("rejoin failed");
    expect(rejoined.moderatorCountdown).toMatchObject({ durationMs: 30_000 });

    const stopped = waitForEvent(playerSocket, "moderatorCountdownChanged");
    await emitWithAck(hostSocket, "moderator.setCountdown", { durationMs: null });
    expect(await stopped).toMatchObject({ endsAtEpochMs: null });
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

  it("switches from a classic-quiz round to a guess-the-picture round, keeping the score already earned", async () => {
    const hostSocket = connectClient();
    const created = await emitWithAck<CreateSessionResult>(hostSocket, "createSession", {
      displayName: "Marta",
      quiz: createMixedModeQuiz(),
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
    const scoredBeforeSwitch = waitForEvent(hostSocket, "playerScoreUpdated");
    await emitWithAck(hostSocket, "moderator.resolveBuzz", {
      playerId: joined.playerId,
      outcome: "correct",
    });
    const scoreBeforeSwitch = await scoredBeforeSwitch;
    expect(scoreBeforeSwitch).toMatchObject({ systemPoints: 2 });

    const roundChanged = waitForEvent(hostSocket, "roundChanged");
    const picturePresented = waitForEvent(hostSocket, "pictureQuestionPresented");
    const switchResult = await emitWithAck(hostSocket, "moderator.switchRound", { roundIndex: 1 });
    expect(switchResult.ok).toBe(true);

    const roundChangedEvent = await roundChanged;
    expect(roundChangedEvent).toMatchObject({
      type: "roundChanged",
      roundIndex: 1,
      totalRounds: 2,
      gameModeId: GUESS_THE_PICTURE_GAME_MODE_ID,
    });
    const picturePresentedEvent = await picturePresented;
    expect(picturePresentedEvent).toMatchObject({
      type: "pictureQuestionPresented",
      imageUrl: "https://example.com/picture.png",
    });

    // The roster and score earned in round 1 must survive the switch —
    // rejoining right after confirms the server still has it, not just
    // that the score event happened to fire before the switch.
    const rejoined = await emitWithAck<RejoinSessionResult>(hostSocket, "rejoinSession", {
      sessionCode: created.sessionCode,
      playerId: created.playerId,
    });
    if (!rejoined.ok) throw new Error("rejoinSession failed");
    expect(rejoined.playerScores.find((score) => score.playerId === joined.playerId)).toMatchObject(
      { systemPoints: 2 },
    );
    expect(rejoined.currentRoundIndex).toBe(1);
    expect(rejoined.totalRounds).toBe(2);
  });

  it("rejects switching to a round index that does not exist in the quiz", async () => {
    const hostSocket = connectClient();
    const created = await emitWithAck<CreateSessionResult>(hostSocket, "createSession", {
      displayName: "Marta",
      quiz: createMixedModeQuiz(),
    });
    if (!created.ok) throw new Error("createSession failed");

    await emitWithAck(hostSocket, "startGame");
    const result = await emitWithAck(hostSocket, "moderator.switchRound", { roundIndex: 5 });

    expect(result).toMatchObject({ ok: false, code: "ROUND_INDEX_OUT_OF_BOUNDS" });
  });

  it("rejects a non-moderator trying to switch rounds", async () => {
    const hostSocket = connectClient();
    const created = await emitWithAck<CreateSessionResult>(hostSocket, "createSession", {
      displayName: "Marta",
      quiz: createMixedModeQuiz(),
    });
    if (!created.ok) throw new Error("createSession failed");

    const playerSocket = connectClient();
    await emitWithAck<JoinSessionResult>(playerSocket, "joinSession", {
      sessionCode: created.sessionCode,
      displayName: "Kuba",
    });

    await emitWithAck(hostSocket, "startGame");
    const result = await emitWithAck(playerSocket, "moderator.switchRound", { roundIndex: 1 });

    expect(result).toMatchObject({ ok: false, code: "UNAUTHORIZED_MODERATOR_ACTION" });
  });

  it("broadcasts a fullscreen toggle for the picture round to every connected client", async () => {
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

    const playerSawFullscreenOn = waitForEvent(playerSocket, "pictureFullscreenChanged");
    const toggleOn = await emitWithAck(hostSocket, "moderator.setPictureFullscreen", {
      enabled: true,
    });
    expect(toggleOn.ok).toBe(true);
    expect(await playerSawFullscreenOn).toMatchObject({
      type: "pictureFullscreenChanged",
      enabled: true,
    });

    const rejoined = await emitWithAck<RejoinSessionResult>(hostSocket, "rejoinSession", {
      sessionCode: created.sessionCode,
      playerId: created.playerId,
    });
    if (!rejoined.ok) throw new Error("rejoinSession failed");
    expect(rejoined.currentPictureQuestion?.fullscreen).toBe(true);
  });

  it("rejects a non-moderator toggling picture fullscreen", async () => {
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
    const result = await emitWithAck(playerSocket, "moderator.setPictureFullscreen", {
      enabled: true,
    });

    expect(result).toMatchObject({ ok: false, code: "UNAUTHORIZED_MODERATOR_ACTION" });
  });

  it("rejects toggling picture fullscreen outside a guess-the-picture round", async () => {
    const hostSocket = connectClient();
    const created = await emitWithAck<CreateSessionResult>(hostSocket, "createSession", {
      displayName: "Marta",
    });
    if (!created.ok) throw new Error("createSession failed");

    await emitWithAck(hostSocket, "startGame");
    const result = await emitWithAck(hostSocket, "moderator.setPictureFullscreen", {
      enabled: true,
    });

    expect(result).toMatchObject({ ok: false, code: "NO_ACTIVE_QUESTION" });
  });

  it("lets the moderator swap in an entirely different quiz mid-game, keeping the score already earned", async () => {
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

    // Play the built-in demo round first, so there's a score to protect.
    await emitWithAck(hostSocket, "startGame");
    await emitWithAck<{ arrivalRank: number }>(playerSocket, "buzz");
    const scoredBeforeLoad = waitForEvent(hostSocket, "playerScoreUpdated");
    await emitWithAck(hostSocket, "moderator.resolveBuzz", {
      playerId: joined.playerId,
      outcome: "correct",
    });
    await scoredBeforeLoad;

    const roundChanged = waitForEvent(hostSocket, "roundChanged");
    const picturePresented = waitForEvent(hostSocket, "pictureQuestionPresented");
    const loadResult = await emitWithAck(hostSocket, "moderator.loadQuiz", {
      quiz: createPictureQuiz("moderator"),
    });
    expect(loadResult.ok).toBe(true);

    const roundChangedEvent = await roundChanged;
    expect(roundChangedEvent).toMatchObject({
      type: "roundChanged",
      roundIndex: 0,
      totalRounds: 1,
      gameModeId: GUESS_THE_PICTURE_GAME_MODE_ID,
    });
    const picturePresentedEvent = await picturePresented;
    expect(picturePresentedEvent).toMatchObject({
      type: "pictureQuestionPresented",
      imageUrl: "https://example.com/picture.png",
    });

    const rejoined = await emitWithAck<RejoinSessionResult>(hostSocket, "rejoinSession", {
      sessionCode: created.sessionCode,
      playerId: created.playerId,
    });
    if (!rejoined.ok) throw new Error("rejoinSession failed");
    expect(rejoined.playerScores.find((score) => score.playerId === joined.playerId)).toMatchObject(
      { systemPoints: 2 },
    );
    expect(rejoined.totalRounds).toBe(1);
  });

  it("broadcasts themeChanged when the loaded quiz brings its own theme", async () => {
    const hostSocket = connectClient();
    const created = await emitWithAck<CreateSessionResult>(hostSocket, "createSession", {
      displayName: "Marta",
    });
    if (!created.ok) throw new Error("createSession failed");

    await emitWithAck(hostSocket, "startGame");

    const themeChanged = waitForEvent(hostSocket, "themeChanged");
    const loadResult = await emitWithAck(hostSocket, "moderator.loadQuiz", {
      quiz: createPictureQuiz("moderator"),
      theme: {
        id: "neon-arcade",
        displayName: "Neon Arcade",
        colors: {
          background: "#0e0716",
          surface: "#140a20",
          ink: "#f4e9ff",
          inkMuted: "#9a7dc4",
          accent: "#ff2fb0",
          accentInk: "#140a20",
        },
        fonts: {
          display: "'Press Start 2P', monospace",
          body: "'Space Mono', monospace",
          mono: "'Space Mono', monospace",
        },
        sounds: {},
        buzzInAnimationId: "shake",
        buttonPressAnimationId: "shake",
      },
    });
    expect(loadResult.ok).toBe(true);

    const themeChangedEvent = await themeChanged;
    expect(themeChangedEvent).toMatchObject({ type: "themeChanged", theme: { id: "neon-arcade" } });
  });

  it("rejects a non-moderator trying to load a different quiz", async () => {
    const hostSocket = connectClient();
    const created = await emitWithAck<CreateSessionResult>(hostSocket, "createSession", {
      displayName: "Marta",
    });
    if (!created.ok) throw new Error("createSession failed");

    const playerSocket = connectClient();
    await emitWithAck<JoinSessionResult>(playerSocket, "joinSession", {
      sessionCode: created.sessionCode,
      displayName: "Kuba",
    });

    await emitWithAck(hostSocket, "startGame");
    const result = await emitWithAck(playerSocket, "moderator.loadQuiz", {
      quiz: createPictureQuiz("moderator"),
    });

    expect(result).toMatchObject({ ok: false, code: "UNAUTHORIZED_MODERATOR_ACTION" });
  });

  it("lets the moderator switch a picture round from automatic timer reveal to moderator-stepped reveal", async () => {
    const hostSocket = connectClient();
    const created = await emitWithAck<CreateSessionResult>(hostSocket, "createSession", {
      displayName: "Marta",
      quiz: createPictureQuiz("timer"),
    });
    if (!created.ok) throw new Error("createSession failed");

    await emitWithAck(hostSocket, "startGame");

    const configChanged = waitForEvent(hostSocket, "pictureModeConfigChanged");
    const result = await emitWithAck(hostSocket, "moderator.updatePictureModeConfig", {
      revealMode: "moderator",
      revealStepPercent: 20,
    });
    expect(result.ok).toBe(true);

    const configChangedEvent = await configChanged;
    expect(configChangedEvent).toMatchObject({
      type: "pictureModeConfigChanged",
      revealMode: "moderator",
      revealStepPercent: 20,
    });
    expect(configChangedEvent).not.toHaveProperty("revealStartEpochMs");

    // Reveal must now be driven by moderator.revealMore, not the clock.
    const revealResult = await emitWithAck<{ revealPercent: number }>(
      hostSocket,
      "moderator.revealMore",
    );
    expect(revealResult).toEqual({ ok: true, revealPercent: 20 });
  });

  it("lets the moderator configure a custom reveal duration for the automatic timer", async () => {
    const hostSocket = connectClient();
    const created = await emitWithAck<CreateSessionResult>(hostSocket, "createSession", {
      displayName: "Marta",
      quiz: createPictureQuiz("moderator"),
    });
    if (!created.ok) throw new Error("createSession failed");

    await emitWithAck(hostSocket, "startGame");

    const configChanged = waitForEvent(hostSocket, "pictureModeConfigChanged");
    const result = await emitWithAck(hostSocket, "moderator.updatePictureModeConfig", {
      revealMode: "timer",
      revealDurationMs: 45_000,
    });
    expect(result.ok).toBe(true);

    const configChangedEvent = await configChanged;
    expect(configChangedEvent).toMatchObject({
      type: "pictureModeConfigChanged",
      revealMode: "timer",
      revealDurationMs: 45_000,
    });
    expect(configChangedEvent).toHaveProperty("revealStartEpochMs");
  });

  it("rejects a non-moderator trying to change picture reveal settings", async () => {
    const hostSocket = connectClient();
    const created = await emitWithAck<CreateSessionResult>(hostSocket, "createSession", {
      displayName: "Marta",
      quiz: createPictureQuiz("timer"),
    });
    if (!created.ok) throw new Error("createSession failed");

    const playerSocket = connectClient();
    await emitWithAck<JoinSessionResult>(playerSocket, "joinSession", {
      sessionCode: created.sessionCode,
      displayName: "Kuba",
    });

    await emitWithAck(hostSocket, "startGame");
    const result = await emitWithAck(playerSocket, "moderator.updatePictureModeConfig", {
      revealMode: "moderator",
    });

    expect(result).toMatchObject({ ok: false, code: "UNAUTHORIZED_MODERATOR_ACTION" });
  });

  it("rejects changing picture reveal settings outside a guess-the-picture round", async () => {
    const hostSocket = connectClient();
    const created = await emitWithAck<CreateSessionResult>(hostSocket, "createSession", {
      displayName: "Marta",
    });
    if (!created.ok) throw new Error("createSession failed");

    await emitWithAck(hostSocket, "startGame");
    const result = await emitWithAck(hostSocket, "moderator.updatePictureModeConfig", {
      revealMode: "moderator",
    });

    expect(result).toMatchObject({ ok: false, code: "NO_ACTIVE_QUESTION" });
  });

  it("broadcasts the scoreboard to every connected client when the moderator shows it", async () => {
    const hostSocket = connectClient();
    const created = await emitWithAck<CreateSessionResult>(hostSocket, "createSession", {
      displayName: "Marta",
    });
    if (!created.ok) throw new Error("createSession failed");

    const playerSocket = connectClient();
    await emitWithAck<JoinSessionResult>(playerSocket, "joinSession", {
      sessionCode: created.sessionCode,
      displayName: "Kuba",
    });

    await emitWithAck(hostSocket, "startGame");

    const playerSawScoreboard = waitForEvent(playerSocket, "scoreboardVisibilityChanged");
    const showResult = await emitWithAck(hostSocket, "moderator.setScoreboardVisible", {
      visible: true,
    });
    expect(showResult.ok).toBe(true);
    expect(await playerSawScoreboard).toMatchObject({
      type: "scoreboardVisibilityChanged",
      visible: true,
    });

    const rejoined = await emitWithAck<RejoinSessionResult>(hostSocket, "rejoinSession", {
      sessionCode: created.sessionCode,
      playerId: created.playerId,
    });
    if (!rejoined.ok) throw new Error("rejoinSession failed");
    expect(rejoined.scoreboardVisible).toBe(true);
  });

  it("rejects a non-moderator trying to show the scoreboard to everyone", async () => {
    const hostSocket = connectClient();
    const created = await emitWithAck<CreateSessionResult>(hostSocket, "createSession", {
      displayName: "Marta",
    });
    if (!created.ok) throw new Error("createSession failed");

    const playerSocket = connectClient();
    await emitWithAck<JoinSessionResult>(playerSocket, "joinSession", {
      sessionCode: created.sessionCode,
      displayName: "Kuba",
    });

    await emitWithAck(hostSocket, "startGame");
    const result = await emitWithAck(playerSocket, "moderator.setScoreboardVisible", {
      visible: true,
    });

    expect(result).toMatchObject({ ok: false, code: "UNAUTHORIZED_MODERATOR_ACTION" });
  });

  it("broadcasts themeChanged to every connected client when the moderator switches themes", async () => {
    const hostSocket = connectClient();
    const created = await emitWithAck<CreateSessionResult>(hostSocket, "createSession", {
      displayName: "Marta",
    });
    if (!created.ok) throw new Error("createSession failed");

    const playerSocket = connectClient();
    await emitWithAck<JoinSessionResult>(playerSocket, "joinSession", {
      sessionCode: created.sessionCode,
      displayName: "Kuba",
    });

    const playerSawTheme = waitForEvent(playerSocket, "themeChanged");
    const result = await emitWithAck(hostSocket, "moderator.setTheme", {
      themeId: "neon-arcade",
    });
    expect(result.ok).toBe(true);
    expect(await playerSawTheme).toMatchObject({
      type: "themeChanged",
      theme: { id: "neon-arcade" },
    });

    const rejoined = await emitWithAck<RejoinSessionResult>(hostSocket, "rejoinSession", {
      sessionCode: created.sessionCode,
      playerId: created.playerId,
    });
    if (!rejoined.ok) throw new Error("rejoinSession failed");
    expect(rejoined.theme.id).toBe("neon-arcade");
  });

  it("rejects a non-moderator trying to switch themes", async () => {
    const hostSocket = connectClient();
    const created = await emitWithAck<CreateSessionResult>(hostSocket, "createSession", {
      displayName: "Marta",
    });
    if (!created.ok) throw new Error("createSession failed");

    const playerSocket = connectClient();
    await emitWithAck<JoinSessionResult>(playerSocket, "joinSession", {
      sessionCode: created.sessionCode,
      displayName: "Kuba",
    });

    const result = await emitWithAck(playerSocket, "moderator.setTheme", {
      themeId: "neon-arcade",
    });

    expect(result).toMatchObject({ ok: false, code: "UNAUTHORIZED_MODERATOR_ACTION" });
  });

  it("rejects an unknown theme id", async () => {
    const hostSocket = connectClient();
    const created = await emitWithAck<CreateSessionResult>(hostSocket, "createSession", {
      displayName: "Marta",
    });
    if (!created.ok) throw new Error("createSession failed");

    const result = await emitWithAck(hostSocket, "moderator.setTheme", {
      themeId: "not-a-real-theme",
    });

    expect(result).toMatchObject({ ok: false, code: "UNKNOWN_THEME" });
  });

  describe("familiada", () => {
    it("runs a full board through to a controlling team winning the pot", async () => {
      const hostSocket = connectClient();
      const created = await emitWithAck<CreateSessionResult>(hostSocket, "createSession", {
        displayName: "Marta",
        quiz: createFamiliadaQuiz(),
      });
      if (!created.ok) throw new Error("createSession failed");

      const playerSocket = connectClient();
      const joined = await emitWithAck<JoinSessionResult>(playerSocket, "joinSession", {
        sessionCode: created.sessionCode,
        displayName: "Kuba",
      });
      if (!joined.ok) throw new Error("joinSession failed");

      const questionPresented = waitForEvent(hostSocket, "familiadaQuestionPresented");
      await emitWithAck(hostSocket, "startGame");
      const presented = await questionPresented;
      expect(presented).toMatchObject({ type: "familiadaQuestionPresented", answerCount: 4 });

      await emitWithAck<{ arrivalRank: number }>(playerSocket, "buzz");

      const boardAfterFaceoff = waitForEvent(hostSocket, "familiadaBoardChanged");
      const resolveResult = await emitWithAck<{ correct: boolean }>(
        hostSocket,
        "moderator.familiadaResolveBuzz",
        { playerId: joined.playerId, answerIndex: 0 },
      );
      expect(resolveResult).toEqual({ ok: true, correct: true });
      expect(await boardAfterFaceoff).toMatchObject({
        type: "familiadaBoardChanged",
        revealedAnswers: [{ index: 0, text: "Stove", points: 40 }],
        controllingPlayerId: joined.playerId,
      });

      await emitWithAck(hostSocket, "moderator.familiadaReveal", { answerIndex: 1 });
      await emitWithAck(hostSocket, "moderator.familiadaReveal", { answerIndex: 2 });

      const finalScore = waitForEvent(hostSocket, "playerScoreUpdated");
      const lastReveal = await emitWithAck<{ allRevealed: boolean }>(
        hostSocket,
        "moderator.familiadaReveal",
        { answerIndex: 3 },
      );
      expect(lastReveal).toEqual({ ok: true, allRevealed: true });

      // 40 + 30 + 20 + 10 = 100, awarded only once the board fills up.
      expect(await finalScore).toMatchObject({
        type: "playerScoreUpdated",
        playerId: joined.playerId,
        systemPoints: 100,
      });
    });

    it("passes the face-off to the other side without a strike when a guess is wrong", async () => {
      const hostSocket = connectClient();
      const created = await emitWithAck<CreateSessionResult>(hostSocket, "createSession", {
        displayName: "Marta",
        quiz: createFamiliadaQuiz(),
      });
      if (!created.ok) throw new Error("createSession failed");

      const playerSocket = connectClient();
      const joined = await emitWithAck<JoinSessionResult>(playerSocket, "joinSession", {
        sessionCode: created.sessionCode,
        displayName: "Kuba",
      });
      if (!joined.ok) throw new Error("joinSession failed");

      const rivalSocket = connectClient();
      const rival = await emitWithAck<JoinSessionResult>(rivalSocket, "joinSession", {
        sessionCode: created.sessionCode,
        displayName: "Ola",
      });
      if (!rival.ok) throw new Error("joinSession failed");

      await emitWithAck(hostSocket, "startGame");
      await emitWithAck<{ arrivalRank: number }>(playerSocket, "buzz");

      const boardChanged = waitForEvent(hostSocket, "familiadaBoardChanged");
      const resolveResult = await emitWithAck<{ correct: boolean }>(
        hostSocket,
        "moderator.familiadaResolveBuzz",
        { playerId: joined.playerId, answerIndex: null },
      );
      expect(resolveResult).toEqual({ ok: true, correct: false });

      // A miss costs no strike and hands nobody the board; it passes the
      // turn to someone who has not had an attempt yet.
      expect(await boardChanged).toMatchObject({
        type: "familiadaBoardChanged",
        strikes: 0,
        controllingPlayerId: null,
        faceoffAttemptedPlayerIds: [joined.playerId],
        currentAnswererPlayerId: rival.playerId,
      });
    });

    it("keeps the face-off going round both sides until someone lands an answer", async () => {
      const hostSocket = connectClient();
      const created = await emitWithAck<CreateSessionResult>(hostSocket, "createSession", {
        displayName: "Marta",
        quiz: createFamiliadaQuiz(),
      });
      if (!created.ok) throw new Error("createSession failed");

      const firstSocket = connectClient();
      const first = await emitWithAck<JoinSessionResult>(firstSocket, "joinSession", {
        sessionCode: created.sessionCode,
        displayName: "Kuba",
      });
      if (!first.ok) throw new Error("joinSession failed");

      const secondSocket = connectClient();
      const second = await emitWithAck<JoinSessionResult>(secondSocket, "joinSession", {
        sessionCode: created.sessionCode,
        displayName: "Ola",
      });
      if (!second.ok) throw new Error("joinSession failed");

      await emitWithAck(hostSocket, "startGame");
      await emitWithAck<{ arrivalRank: number }>(firstSocket, "buzz");

      await emitWithAck(hostSocket, "moderator.familiadaResolveBuzz", {
        playerId: first.playerId,
        answerIndex: null,
      });

      // Everyone has now tried once; the duel does not run out, it comes
      // back round to the first player, and every miss is counted.
      const afterSecondMiss = waitForEvent(hostSocket, "familiadaBoardChanged");
      await emitWithAck(hostSocket, "moderator.familiadaResolveBuzz", {
        playerId: second.playerId,
        answerIndex: null,
      });
      expect(await afterSecondMiss).toMatchObject({
        controllingPlayerId: null,
        strikes: 0,
        currentAnswererPlayerId: first.playerId,
        wrongAnswerCount: 2,
      });
    });

    /** A Familiada session with two one-player teams, already started and with the first player buzzed in. */
    async function startTwoTeamFaceoff(): Promise<{
      hostSocket: Socket;
      first: { playerId: string };
      second: { playerId: string };
    }> {
      const hostSocket = connectClient();
      const created = await emitWithAck<CreateSessionResult>(hostSocket, "createSession", {
        displayName: "Marta",
        quiz: createFamiliadaQuiz(),
      });
      if (!created.ok) throw new Error("createSession failed");

      const firstSocket = connectClient();
      const first = await emitWithAck<JoinSessionResult>(firstSocket, "joinSession", {
        sessionCode: created.sessionCode,
        displayName: "Kuba",
      });
      const second = await emitWithAck<JoinSessionResult>(connectClient(), "joinSession", {
        sessionCode: created.sessionCode,
        displayName: "Ola",
      });
      if (!first.ok || !second.ok) throw new Error("joinSession failed");

      await emitWithAck(hostSocket, "createTeam", { teamName: "Red" });
      const lobby = waitForEvent(hostSocket, "lobbyUpdated" as GameEvent["type"]);
      await emitWithAck(hostSocket, "createTeam", { teamName: "Blue" });
      const { lobby: state } = (await lobby) as unknown as {
        lobby: { teams: Array<{ teamId: string }> };
      };
      const [red, blue] = state.teams;
      if (red === undefined || blue === undefined) throw new Error("teams missing");
      await emitWithAck(hostSocket, "assignTeam", { playerId: first.playerId, teamId: red.teamId });
      await emitWithAck(hostSocket, "assignTeam", {
        playerId: second.playerId,
        teamId: blue.teamId,
      });

      await emitWithAck(hostSocket, "startGame");
      await emitWithAck<{ arrivalRank: number }>(firstSocket, "buzz");

      return { hostSocket, first, second };
    }

    it("gives the other side one reply to an answer that is not the top one, and the board to a better one", async () => {
      const { hostSocket, first, second } = await startTwoTeamFaceoff();

      // Two misses first: the duel keeps passing until someone lands one.
      await emitWithAck(hostSocket, "moderator.familiadaResolveBuzz", {
        playerId: first.playerId,
        answerIndex: null,
      });
      await emitWithAck(hostSocket, "moderator.familiadaResolveBuzz", {
        playerId: second.playerId,
        answerIndex: null,
      });

      const afterSecondPlace = waitForEvent(hostSocket, "familiadaBoardChanged");
      await emitWithAck(hostSocket, "moderator.familiadaResolveBuzz", {
        playerId: first.playerId,
        answerIndex: 1,
      });
      expect(await afterSecondPlace).toMatchObject({
        controllingPlayerId: null,
        faceoffLeadingAnswerIndex: 1,
        currentAnswererPlayerId: second.playerId,
      });

      const afterReply = waitForEvent(hostSocket, "familiadaBoardChanged");
      await emitWithAck(hostSocket, "moderator.familiadaResolveBuzz", {
        playerId: second.playerId,
        answerIndex: 0,
      });
      expect(await afterReply).toMatchObject({
        controllingPlayerId: second.playerId,
        faceoffLeadingAnswerIndex: null,
        faceoffTeamId: null,
      });
    });

    it("leaves the question with the first side when the reply misses or is worth less", async () => {
      const { hostSocket, first, second } = await startTwoTeamFaceoff();

      await emitWithAck(hostSocket, "moderator.familiadaResolveBuzz", {
        playerId: first.playerId,
        answerIndex: 1,
      });

      const afterReply = waitForEvent(hostSocket, "familiadaBoardChanged");
      await emitWithAck(hostSocket, "moderator.familiadaResolveBuzz", {
        playerId: second.playerId,
        answerIndex: 3,
      });
      expect(await afterReply).toMatchObject({
        controllingPlayerId: first.playerId,
        revealedAnswers: [
          { index: 1, points: 30 },
          { index: 3, points: 10 },
        ],
      });
    });

    it("hands the board straight over for the top answer", async () => {
      const { hostSocket, first } = await startTwoTeamFaceoff();

      const board = waitForEvent(hostSocket, "familiadaBoardChanged");
      await emitWithAck(hostSocket, "moderator.familiadaResolveBuzz", {
        playerId: first.playerId,
        answerIndex: 0,
      });
      expect(await board).toMatchObject({
        controllingPlayerId: first.playerId,
        faceoffLeadingAnswerIndex: null,
      });
    });

    it("rotates the turn through the controlling team and flags the opponents' conference at two strikes", async () => {
      const hostSocket = connectClient();
      const created = await emitWithAck<CreateSessionResult>(hostSocket, "createSession", {
        displayName: "Marta",
        quiz: createFamiliadaQuiz(),
      });
      if (!created.ok) throw new Error("createSession failed");

      // createTeam acks with nothing; the new team's id arrives on the
      // lobby broadcast, which is the only place it is ever published.
      const lobbyWithTeam = new Promise<{ lobby: { teams: ReadonlyArray<{ teamId: string }> } }>(
        (resolve) => {
          hostSocket.once("lobbyUpdated", (event: unknown) =>
            resolve(event as { lobby: { teams: ReadonlyArray<{ teamId: string }> } }),
          );
        },
      );
      const teamResult = await emitWithAck(hostSocket, "createTeam", { teamName: "Kowalscy" });
      if (!teamResult.ok) throw new Error("createTeam failed");
      const teamId = (await lobbyWithTeam).lobby.teams[0]?.teamId;
      if (teamId === undefined) throw new Error("no team on the lobby broadcast");

      const firstSocket = connectClient();
      const first = await emitWithAck<JoinSessionResult>(firstSocket, "joinSession", {
        sessionCode: created.sessionCode,
        displayName: "Kuba",
      });
      if (!first.ok) throw new Error("joinSession failed");

      const secondSocket = connectClient();
      const second = await emitWithAck<JoinSessionResult>(secondSocket, "joinSession", {
        sessionCode: created.sessionCode,
        displayName: "Ola",
      });
      if (!second.ok) throw new Error("joinSession failed");

      for (const playerId of [first.playerId, second.playerId]) {
        await emitWithAck(hostSocket, "assignTeam", { playerId, teamId });
      }

      await emitWithAck(hostSocket, "startGame");
      await emitWithAck<{ arrivalRank: number }>(firstSocket, "buzz");

      // Winning the face-off hands the board to the winner's team and puts
      // the next member of it on the spot, not the winner again.
      const afterFaceoff = waitForEvent(hostSocket, "familiadaBoardChanged");
      await emitWithAck(hostSocket, "moderator.familiadaResolveBuzz", {
        playerId: first.playerId,
        answerIndex: 0,
      });
      expect(await afterFaceoff).toMatchObject({
        controllingTeamId: teamId,
        currentAnswererPlayerId: second.playerId,
      });

      // A strike costs that member their turn but not the team the board,
      // so the turn comes back round.
      const afterFirstStrike = waitForEvent(hostSocket, "familiadaBoardChanged");
      await emitWithAck(hostSocket, "moderator.familiadaStrike");
      expect(await afterFirstStrike).toMatchObject({
        strikes: 1,
        currentAnswererPlayerId: first.playerId,
        isOpponentConferring: false,
      });

      const afterSecondStrike = waitForEvent(hostSocket, "familiadaBoardChanged");
      await emitWithAck(hostSocket, "moderator.familiadaStrike");
      expect(await afterSecondStrike).toMatchObject({
        strikes: 2,
        currentAnswererPlayerId: second.playerId,
        isOpponentConferring: true,
      });
    });

    it("reveals the slots nobody reached without paying the pot a second time", async () => {
      const hostSocket = connectClient();
      const created = await emitWithAck<CreateSessionResult>(hostSocket, "createSession", {
        displayName: "Marta",
        quiz: createFamiliadaQuiz(),
      });
      if (!created.ok) throw new Error("createSession failed");

      const playerSocket = connectClient();
      const joined = await emitWithAck<JoinSessionResult>(playerSocket, "joinSession", {
        sessionCode: created.sessionCode,
        displayName: "Kuba",
      });
      if (!joined.ok) throw new Error("joinSession failed");

      const rivalSocket = connectClient();
      const rival = await emitWithAck<JoinSessionResult>(rivalSocket, "joinSession", {
        sessionCode: created.sessionCode,
        displayName: "Ola",
      });
      if (!rival.ok) throw new Error("joinSession failed");

      await emitWithAck(hostSocket, "startGame");
      await emitWithAck<{ arrivalRank: number }>(playerSocket, "buzz");
      await emitWithAck(hostSocket, "moderator.familiadaResolveBuzz", {
        playerId: joined.playerId,
        answerIndex: 0,
      });

      await emitWithAck(hostSocket, "moderator.familiadaStrike");
      await emitWithAck(hostSocket, "moderator.familiadaStrike");
      await emitWithAck(hostSocket, "moderator.familiadaStrike");

      const controllerScore = waitForEvent(hostSocket, "playerScoreUpdated");
      await emitWithAck(hostSocket, "moderator.familiadaSteal", {
        playerId: rival.playerId,
        answerIndex: null,
      });
      // The missed steal leaves the 40 already on the board with the controller.
      expect(await controllerScore).toMatchObject({
        playerId: joined.playerId,
        systemPoints: 40,
      });

      const afterMopUp = waitForEvent(hostSocket, "familiadaBoardChanged");
      const mopUp = await emitWithAck<{ revealedAll: boolean }>(
        hostSocket,
        "moderator.familiadaRevealRemaining",
      );
      expect(mopUp).toEqual({ ok: true, revealedAll: true });

      const board = (await afterMopUp) as { revealedAnswers: ReadonlyArray<unknown> };
      expect(board.revealedAnswers).toHaveLength(4);

      // Turning those over must not top the winner up with the points
      // nobody actually named, so a rejoin still reports the same total.
      const rejoined = await emitWithAck<RejoinSessionResult>(playerSocket, "rejoinSession", {
        sessionCode: created.sessionCode,
        playerId: joined.playerId,
      });
      if (!rejoined.ok) throw new Error("rejoinSession failed");
      expect(
        rejoined.playerScores.find((entry) => entry.playerId === joined.playerId)?.systemPoints,
      ).toBe(40);
    });

    it("opens a steal after three strikes and awards the pot to a correct steal", async () => {
      const hostSocket = connectClient();
      const created = await emitWithAck<CreateSessionResult>(hostSocket, "createSession", {
        displayName: "Marta",
        quiz: createFamiliadaQuiz(),
      });
      if (!created.ok) throw new Error("createSession failed");

      const playerSocket = connectClient();
      const joined = await emitWithAck<JoinSessionResult>(playerSocket, "joinSession", {
        sessionCode: created.sessionCode,
        displayName: "Kuba",
      });
      if (!joined.ok) throw new Error("joinSession failed");

      const stealerSocket = connectClient();
      const stealerJoined = await emitWithAck<JoinSessionResult>(stealerSocket, "joinSession", {
        sessionCode: created.sessionCode,
        displayName: "Ola",
      });
      if (!stealerJoined.ok) throw new Error("joinSession failed");

      await emitWithAck(hostSocket, "startGame");
      await emitWithAck<{ arrivalRank: number }>(playerSocket, "buzz");
      await emitWithAck(hostSocket, "moderator.familiadaResolveBuzz", {
        playerId: joined.playerId,
        answerIndex: 0,
      });

      await emitWithAck(hostSocket, "moderator.familiadaStrike");
      await emitWithAck(hostSocket, "moderator.familiadaStrike");

      const boardAtThirdStrike = waitForEvent(hostSocket, "familiadaBoardChanged");
      const thirdStrike = await emitWithAck<{ strikes: number; stealOpened: boolean }>(
        hostSocket,
        "moderator.familiadaStrike",
      );
      expect(thirdStrike).toEqual({ ok: true, strikes: 3, stealOpened: true });
      expect(await boardAtThirdStrike).toMatchObject({
        type: "familiadaBoardChanged",
        strikes: 3,
        isStealPhase: true,
      });

      const stealerScore = waitForEvent(hostSocket, "playerScoreUpdated");
      const stealResult = await emitWithAck<{ correct: boolean }>(
        hostSocket,
        "moderator.familiadaSteal",
        { playerId: stealerJoined.playerId, answerIndex: 1 },
      );
      expect(stealResult).toEqual({ ok: true, correct: true });

      // 40 (already revealed by the controller) + 30 (the steal) = 70, all to the stealer.
      expect(await stealerScore).toMatchObject({
        type: "playerScoreUpdated",
        playerId: stealerJoined.playerId,
        systemPoints: 70,
      });
    });

    it("awards the pot back to the controller when the steal attempt misses", async () => {
      const hostSocket = connectClient();
      const created = await emitWithAck<CreateSessionResult>(hostSocket, "createSession", {
        displayName: "Marta",
        quiz: createFamiliadaQuiz(),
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
      await emitWithAck(hostSocket, "moderator.familiadaResolveBuzz", {
        playerId: joined.playerId,
        answerIndex: 0,
      });
      await emitWithAck(hostSocket, "moderator.familiadaStrike");
      await emitWithAck(hostSocket, "moderator.familiadaStrike");
      await emitWithAck(hostSocket, "moderator.familiadaStrike");

      const controllerScore = waitForEvent(hostSocket, "playerScoreUpdated");
      const stealResult = await emitWithAck<{ correct: boolean }>(
        hostSocket,
        "moderator.familiadaSteal",
        { playerId: "some-other-player-id", answerIndex: null },
      );
      expect(stealResult).toEqual({ ok: true, correct: false });

      expect(await controllerScore).toMatchObject({
        type: "playerScoreUpdated",
        playerId: joined.playerId,
        systemPoints: 40,
      });
    });

    it("rejects a non-moderator trying to resolve the familiada face-off", async () => {
      const hostSocket = connectClient();
      const created = await emitWithAck<CreateSessionResult>(hostSocket, "createSession", {
        displayName: "Marta",
        quiz: createFamiliadaQuiz(),
      });
      if (!created.ok) throw new Error("createSession failed");

      const playerSocket = connectClient();
      const joined = await emitWithAck<JoinSessionResult>(playerSocket, "joinSession", {
        sessionCode: created.sessionCode,
        displayName: "Kuba",
      });
      if (!joined.ok) throw new Error("joinSession failed");

      await emitWithAck(hostSocket, "startGame");
      const result = await emitWithAck(playerSocket, "moderator.familiadaResolveBuzz", {
        playerId: joined.playerId,
        answerIndex: 0,
      });

      expect(result).toMatchObject({ ok: false, code: "UNAUTHORIZED_MODERATOR_ACTION" });
    });

    it("rejects revealing an answer outside a familiada round", async () => {
      const hostSocket = connectClient();
      const created = await emitWithAck<CreateSessionResult>(hostSocket, "createSession", {
        displayName: "Marta",
      });
      if (!created.ok) throw new Error("createSession failed");

      await emitWithAck(hostSocket, "startGame");
      const result = await emitWithAck(hostSocket, "moderator.familiadaReveal", {
        answerIndex: 0,
      });

      expect(result).toMatchObject({ ok: false, code: "NO_ACTIVE_QUESTION" });
    });

    it("keeps the roster and scores when switching from familiada to a classic-quiz round", async () => {
      const hostSocket = connectClient();
      const mixedQuiz = createFamiliadaQuiz();
      const classicQuiz = createMixedModeQuiz();
      mixedQuiz.rounds = [...mixedQuiz.rounds, ...classicQuiz.rounds];

      const created = await emitWithAck<CreateSessionResult>(hostSocket, "createSession", {
        displayName: "Marta",
        quiz: mixedQuiz,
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
      await emitWithAck(hostSocket, "moderator.familiadaResolveBuzz", {
        playerId: joined.playerId,
        answerIndex: 0,
      });
      await emitWithAck(hostSocket, "moderator.familiadaReveal", { answerIndex: 1 });
      await emitWithAck(hostSocket, "moderator.familiadaReveal", { answerIndex: 2 });
      await emitWithAck(hostSocket, "moderator.familiadaReveal", { answerIndex: 3 });

      const questionPresented = waitForEvent(hostSocket, "questionPresented");
      const switchResult = await emitWithAck(hostSocket, "moderator.switchRound", {
        roundIndex: 1,
      });
      expect(switchResult.ok).toBe(true);
      expect(await questionPresented).toMatchObject({ type: "questionPresented" });

      const rejoined = await emitWithAck<RejoinSessionResult>(hostSocket, "rejoinSession", {
        sessionCode: created.sessionCode,
        playerId: created.playerId,
      });
      if (!rejoined.ok) throw new Error("rejoinSession failed");
      expect(
        rejoined.playerScores.find((score) => score.playerId === joined.playerId),
      ).toMatchObject({ systemPoints: 100 });
    });
  });
});
