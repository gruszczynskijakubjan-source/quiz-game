import { describe, expect, it } from "vitest";
import { GameSession } from "./game-session-registry.js";
import { NoActiveRoundError, RoundOrchestratorService } from "./round-orchestrator.service.js";

function createSession(): GameSession {
  return new GameSession("R78Z", Date.now());
}

describe("RoundOrchestratorService", () => {
  it("presents the first question already in the buzz-in phase", () => {
    const orchestrator = new RoundOrchestratorService();
    const session = createSession();

    const view = orchestrator.startRound(session);

    expect(view.questionNumber).toBe(1);
    expect(view.options.length).toBeGreaterThan(0);
    expect(session.currentQuestion.phase).toBe("buzzInPhase");
    expect(session.activeQuestion?.id).toBe(view.questionId);
  });

  it("never reveals which option is correct in the presented view", () => {
    const orchestrator = new RoundOrchestratorService();
    const session = createSession();

    const view = orchestrator.startRound(session);

    expect(view).not.toHaveProperty("correctOptionIndex");
    expect(session.activeQuestion?.answerKey).not.toHaveProperty("questionNumber");
  });

  it("reports whether another question follows the current one", () => {
    const orchestrator = new RoundOrchestratorService();
    const session = createSession();
    orchestrator.startRound(session);

    expect(orchestrator.hasNextQuestion(session)).toBe(true);
  });

  it("advances to the next question with a fresh buzzer queue and state machine", () => {
    const orchestrator = new RoundOrchestratorService();
    const session = createSession();
    orchestrator.startRound(session);
    session.buzzerQueue.register("player-1", "Marta", Date.now());

    const secondView = orchestrator.advanceToNextQuestion(session);

    expect(secondView.questionNumber).toBe(2);
    expect(session.buzzerQueue.toSnapshot()).toHaveLength(0);
    expect(session.currentQuestion.phase).toBe("buzzInPhase");
  });

  it("reports no next question once the last one has been presented", () => {
    const orchestrator = new RoundOrchestratorService();
    const session = createSession();
    orchestrator.startRound(session);

    while (orchestrator.hasNextQuestion(session)) {
      orchestrator.advanceToNextQuestion(session);
    }

    expect(orchestrator.hasNextQuestion(session)).toBe(false);
  });

  it("carries a question's mediaUrl through to the presented view when it has one", () => {
    const orchestrator = new RoundOrchestratorService();
    const session = createSession();
    let view = orchestrator.startRound(session);

    while (view.mediaUrl === undefined && orchestrator.hasNextQuestion(session)) {
      view = orchestrator.advanceToNextQuestion(session);
    }

    expect(view.mediaUrl).toMatch(/^https:\/\//);
  });

  it("throws advancing a session with no active round", () => {
    const orchestrator = new RoundOrchestratorService();
    const session = createSession();

    expect(() => orchestrator.advanceToNextQuestion(session)).toThrow(NoActiveRoundError);
  });

  it("applies a pending mode config staged before the round starts", () => {
    const orchestrator = new RoundOrchestratorService();
    const session = createSession();

    orchestrator.updatePendingModeConfig(session, { buzzInTimeoutMs: 5_000 });
    const view = orchestrator.startRound(session);

    expect(view.modeConfig.buzzInTimeoutMs).toBe(5_000);
  });

  it("scopes a current-question override to only the question in progress", () => {
    const orchestrator = new RoundOrchestratorService();
    const session = createSession();
    orchestrator.startRound(session);

    orchestrator.updateCurrentQuestionModeConfig(session, { buzzInTimeoutMs: 3_000 });
    expect(orchestrator.effectiveModeConfig(session).buzzInTimeoutMs).toBe(3_000);

    const secondView = orchestrator.advanceToNextQuestion(session);
    expect(secondView.modeConfig.buzzInTimeoutMs).not.toBe(3_000);
    expect(orchestrator.effectiveModeConfig(session).buzzInTimeoutMs).not.toBe(3_000);
  });

  it("persists an all-questions change and clears any current-question override", () => {
    const orchestrator = new RoundOrchestratorService();
    const session = createSession();
    orchestrator.startRound(session);
    orchestrator.updateCurrentQuestionModeConfig(session, { buzzInTimeoutMs: 3_000 });

    orchestrator.updateModeConfig(session, { buzzInTimeoutMs: 9_000 });

    expect(orchestrator.effectiveModeConfig(session).buzzInTimeoutMs).toBe(9_000);
    const secondView = orchestrator.advanceToNextQuestion(session);
    expect(secondView.modeConfig.buzzInTimeoutMs).toBe(9_000);
  });
});
