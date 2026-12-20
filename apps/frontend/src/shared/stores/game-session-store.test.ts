import { beforeEach, describe, expect, it } from "vitest";
import { useGameSessionStore } from "./game-session-store.js";

function resetStore(): void {
  useGameSessionStore.getState().leaveSession();
}

beforeEach(() => {
  resetStore();
});

describe("useGameSessionStore", () => {
  it("starts with no local identity and no session", () => {
    const state = useGameSessionStore.getState();

    expect(state.localIdentity).toBeNull();
    expect(state.sessionCode).toBeNull();
    expect(state.players).toEqual([]);
  });

  it("setLocalIdentity records the session code and identity", () => {
    useGameSessionStore
      .getState()
      .setLocalIdentity("R78Z", { playerId: "p1", displayName: "Marta", role: "moderator" });

    const state = useGameSessionStore.getState();
    expect(state.sessionCode).toBe("R78Z");
    expect(state.localIdentity).toEqual({
      playerId: "p1",
      displayName: "Marta",
      role: "moderator",
    });
  });

  it("applyLobbyState replaces players and teams from a server snapshot", () => {
    useGameSessionStore.getState().applyLobbyState({
      sessionCode: "R78Z",
      status: "lobby",
      players: [
        {
          playerId: "p1",
          displayName: "Marta",
          role: "moderator",
          teamId: null,
          connectionState: "connected",
        },
      ],
      teams: [{ teamId: "t1", teamName: "Owls" }],
    });

    const state = useGameSessionStore.getState();
    expect(state.players).toHaveLength(1);
    expect(state.teams).toEqual([{ teamId: "t1", teamName: "Owls" }]);
    expect(state.sessionStatus).toBe("lobby");
  });

  it("setQuestionPresented sets the current question and resets per-question state", () => {
    useGameSessionStore
      .getState()
      .setBuzzerQueue([
        { playerId: "p1", playerDisplayName: "Marta", arrivalRank: 1, receivedAtEpochMs: 1 },
      ]);

    useGameSessionStore.getState().setQuestionPresented({
      type: "questionPresented",
      sessionCode: "R78Z",
      roundId: "round-1",
      questionId: "q1",
      prompt: "What is 2 + 2?",
      options: ["3", "4"],
      questionNumber: 1,
      totalQuestions: 2,
      abcdOpensAutomatically: false,
      abcdClosesAutomatically: true,
      buzzInTimeoutMs: 15000,
      abcdTimeoutMs: 15000,
    });

    const state = useGameSessionStore.getState();
    expect(state.currentQuestion).toEqual({
      roundId: "round-1",
      questionId: "q1",
      prompt: "What is 2 + 2?",
      options: ["3", "4"],
      questionNumber: 1,
      totalQuestions: 2,
    });
    expect(state.currentQuestionPhase).toBe("buzzInPhase");
    expect(state.buzzerQueue).toEqual([]);
    expect(state.roundCompleted).toBe(false);
  });

  it("setQuestionPhase stores the phase deadline when one is given", () => {
    useGameSessionStore.getState().setQuestionPhase("abcdPhase", 123456);

    expect(useGameSessionStore.getState().phaseDeadlineEpochMs).toBe(123456);
  });

  it("setQuestionPhase clears the deadline when none is given", () => {
    useGameSessionStore.getState().setQuestionPhase("abcdPhase", 123456);
    useGameSessionStore.getState().setQuestionPhase("closed");

    expect(useGameSessionStore.getState().phaseDeadlineEpochMs).toBeNull();
  });

  it("setBuzzerQueue clears a pending phase deadline once someone buzzes in", () => {
    useGameSessionStore.getState().setQuestionPhase("buzzInPhase", 123456);

    useGameSessionStore
      .getState()
      .setBuzzerQueue([
        { playerId: "p1", playerDisplayName: "Marta", arrivalRank: 1, receivedAtEpochMs: 1 },
      ]);

    expect(useGameSessionStore.getState().phaseDeadlineEpochMs).toBeNull();
  });

  it("setBuzzerQueue leaves the deadline alone when the queue is emptied", () => {
    useGameSessionStore.getState().setQuestionPhase("buzzInPhase", 123456);

    useGameSessionStore.getState().setBuzzerQueue([]);

    expect(useGameSessionStore.getState().phaseDeadlineEpochMs).toBe(123456);
  });

  it("setTeamScore upserts a team's score without duplicating entries", () => {
    useGameSessionStore.getState().setTeamScore({ teamId: "t1", systemPoints: 2, manualPoints: 0 });
    useGameSessionStore.getState().setTeamScore({ teamId: "t1", systemPoints: 3, manualPoints: 1 });

    const state = useGameSessionStore.getState();
    expect(state.teamScores).toEqual([{ teamId: "t1", systemPoints: 3, manualPoints: 1 }]);
  });

  it("setTeamScore keeps other teams' scores untouched", () => {
    useGameSessionStore.getState().setTeamScore({ teamId: "t1", systemPoints: 2, manualPoints: 0 });
    useGameSessionStore.getState().setTeamScore({ teamId: "t2", systemPoints: 5, manualPoints: 0 });

    const state = useGameSessionStore.getState();
    expect(state.teamScores).toHaveLength(2);
  });

  it("setPlayerScore upserts a player's score", () => {
    useGameSessionStore
      .getState()
      .setPlayerScore({ playerId: "p1", systemPoints: 1, manualPoints: 0 });
    useGameSessionStore
      .getState()
      .setPlayerScore({ playerId: "p1", systemPoints: 2, manualPoints: 0 });

    expect(useGameSessionStore.getState().playerScores).toEqual([
      { playerId: "p1", systemPoints: 2, manualPoints: 0 },
    ]);
  });

  it("setRoundCompleted flips the roundCompleted flag", () => {
    useGameSessionStore.getState().setRoundCompleted();

    expect(useGameSessionStore.getState().roundCompleted).toBe(true);
  });

  it("setPictureModeConfig updates the active picture question's reveal settings", () => {
    useGameSessionStore.getState().setPictureQuestionPresented({
      type: "pictureQuestionPresented",
      sessionCode: "R78Z",
      roundId: "round-1",
      questionId: "q1",
      imageUrl: "https://example.com/pic.png",
      questionNumber: 1,
      totalQuestions: 1,
      revealMode: "timer",
      revealStyle: "blur",
      revealDurationMs: 20_000,
      revealStepPercent: 10,
      revealStartEpochMs: 1_000,
    });

    useGameSessionStore.getState().setPictureModeConfig({
      type: "pictureModeConfigChanged",
      sessionCode: "R78Z",
      revealMode: "moderator",
      revealStyle: "blur",
      revealDurationMs: 20_000,
      revealStepPercent: 25,
      revealPercent: 40,
    });

    const state = useGameSessionStore.getState();
    expect(state.pictureQuestion?.revealMode).toBe("moderator");
    expect(state.pictureQuestion?.revealStepPercent).toBe(25);
    expect(state.pictureRevealPercent).toBe(40);
  });

  it("setPictureModeConfig clears a stale revealStartEpochMs when switching away from timer mode", () => {
    useGameSessionStore.getState().setPictureQuestionPresented({
      type: "pictureQuestionPresented",
      sessionCode: "R78Z",
      roundId: "round-1",
      questionId: "q1",
      imageUrl: "https://example.com/pic.png",
      questionNumber: 1,
      totalQuestions: 1,
      revealMode: "timer",
      revealStyle: "blur",
      revealDurationMs: 20_000,
      revealStepPercent: 10,
      revealStartEpochMs: 1_000,
    });

    useGameSessionStore.getState().setPictureModeConfig({
      type: "pictureModeConfigChanged",
      sessionCode: "R78Z",
      revealMode: "moderator",
      revealStyle: "blur",
      revealDurationMs: 20_000,
      revealStepPercent: 25,
      revealPercent: 40,
    });

    expect(useGameSessionStore.getState().pictureQuestion?.revealStartEpochMs).toBeUndefined();
  });

  it("setPictureModeConfig sets a fresh revealStartEpochMs when switching back to timer mode", () => {
    useGameSessionStore.getState().setPictureQuestionPresented({
      type: "pictureQuestionPresented",
      sessionCode: "R78Z",
      roundId: "round-1",
      questionId: "q1",
      imageUrl: "https://example.com/pic.png",
      questionNumber: 1,
      totalQuestions: 1,
      revealMode: "moderator",
      revealStyle: "blur",
      revealDurationMs: 20_000,
      revealStepPercent: 10,
    });

    useGameSessionStore.getState().setPictureModeConfig({
      type: "pictureModeConfigChanged",
      sessionCode: "R78Z",
      revealMode: "timer",
      revealStyle: "blur",
      revealDurationMs: 30_000,
      revealStepPercent: 10,
      revealStartEpochMs: 5_000,
      revealPercent: 0,
    });

    expect(useGameSessionStore.getState().pictureQuestion?.revealStartEpochMs).toBe(5_000);
  });

  it("setFamiliadaQuestionPresented starts a fresh empty board", () => {
    useGameSessionStore.getState().setFamiliadaQuestionPresented({
      type: "familiadaQuestionPresented",
      sessionCode: "R78Z",
      roundId: "round-1",
      questionId: "q1",
      prompt: "Name something in a kitchen",
      answerCount: 4,
      questionNumber: 1,
      totalQuestions: 1,
      buzzInTimeoutMs: 15_000,
    });

    const state = useGameSessionStore.getState();
    expect(state.familiadaQuestion).toMatchObject({
      prompt: "Name something in a kitchen",
      answerCount: 4,
      revealedAnswers: [],
      strikes: 0,
      controllingPlayerId: null,
      isStealPhase: false,
    });
    expect(state.currentQuestionPhase).toBe("buzzInPhase");
  });

  it("setFamiliadaBoardChanged merges the latest board state into the active question", () => {
    useGameSessionStore.getState().setFamiliadaQuestionPresented({
      type: "familiadaQuestionPresented",
      sessionCode: "R78Z",
      roundId: "round-1",
      questionId: "q1",
      prompt: "Name something in a kitchen",
      answerCount: 4,
      questionNumber: 1,
      totalQuestions: 1,
      buzzInTimeoutMs: 15_000,
    });

    useGameSessionStore.getState().setFamiliadaBoardChanged({
      type: "familiadaBoardChanged",
      sessionCode: "R78Z",
      revealedAnswers: [{ index: 0, text: "Stove", points: 40 }],
      strikes: 1,
      controllingPlayerId: "p1",
      isStealPhase: false,
      controllingTeamId: "t1",
      currentAnswererPlayerId: "p2",
      faceoffTeamId: null,
      faceoffLeadingAnswerIndex: null,
      faceoffAttemptedPlayerIds: ["p1"],
      stealTeamId: null,
      isOpponentConferring: false,
      isResolved: false,
      stealOutcome: null,
      wrongAnswerCount: 0,
    });

    expect(useGameSessionStore.getState().familiadaQuestion).toMatchObject({
      revealedAnswers: [{ index: 0, text: "Stove", points: 40 }],
      strikes: 1,
      controllingPlayerId: "p1",
    });
  });

  it("leaveSession resets every field back to its initial value", () => {
    useGameSessionStore
      .getState()
      .setLocalIdentity("R78Z", { playerId: "p1", displayName: "Marta", role: "moderator" });
    useGameSessionStore.getState().setRoundCompleted();

    useGameSessionStore.getState().leaveSession();

    const state = useGameSessionStore.getState();
    expect(state.localIdentity).toBeNull();
    expect(state.sessionCode).toBeNull();
    expect(state.roundCompleted).toBe(false);
  });
});
