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
    orchestrator.advanceToNextQuestion(session);

    expect(orchestrator.hasNextQuestion(session)).toBe(false);
  });

  it("throws advancing a session with no active round", () => {
    const orchestrator = new RoundOrchestratorService();
    const session = createSession();

    expect(() => orchestrator.advanceToNextQuestion(session)).toThrow(NoActiveRoundError);
  });
});
