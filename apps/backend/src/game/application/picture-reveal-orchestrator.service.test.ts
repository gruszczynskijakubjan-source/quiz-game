import { describe, expect, it } from "vitest";
import {
  GUESS_THE_PICTURE_GAME_MODE_ID,
  guessThePictureModeConfigSchema,
  type GuessThePictureAnswerKey,
  type Quiz,
} from "@quiz-game/contracts";
import { GameSession } from "./game-session-registry.js";
import { NoActiveRoundError } from "./round-orchestrator.service.js";
import { PictureRevealOrchestratorService } from "./picture-reveal-orchestrator.service.js";

function createSessionWithPictureQuiz(
  modeConfigOverrides: Record<string, unknown> = {},
): GameSession {
  const session = new GameSession("R78Z", Date.now());
  session.customQuiz = {
    id: "quiz-1",
    title: "Picture Round",
    rounds: [
      {
        id: "round-1",
        gameModeId: GUESS_THE_PICTURE_GAME_MODE_ID,
        orderIndex: 0,
        modeConfig: guessThePictureModeConfigSchema.parse(modeConfigOverrides),
        questions: [
          {
            id: "q1",
            orderIndex: 0,
            prompt: "Guess the picture",
            answerKey: {
              imageUrl: "https://example.com/one.png",
              answer: "A cat",
            } satisfies GuessThePictureAnswerKey,
          },
          {
            id: "q2",
            orderIndex: 1,
            prompt: "Guess the picture",
            answerKey: {
              imageUrl: "https://example.com/two.png",
              answer: "A dog",
            } satisfies GuessThePictureAnswerKey,
          },
        ],
      },
    ],
  } satisfies Quiz;

  return session;
}

describe("PictureRevealOrchestratorService", () => {
  it("presents the first question's image without revealing the answer", () => {
    const orchestrator = new PictureRevealOrchestratorService();
    const session = createSessionWithPictureQuiz();

    const view = orchestrator.startRound(session);

    expect(view.imageUrl).toBe("https://example.com/one.png");
    expect(view.questionNumber).toBe(1);
    expect(view).not.toHaveProperty("answer");
    expect(session.currentQuestion.phase).toBe("buzzInPhase");
    expect(session.pictureRevealPercent).toBe(0);
  });

  it("throws starting a round when the session has no uploaded picture quiz", () => {
    const orchestrator = new PictureRevealOrchestratorService();
    const session = new GameSession("R78Z", Date.now());

    expect(() => orchestrator.startRound(session)).toThrow(NoActiveRoundError);
  });

  it("advances to the next question with a fresh buzzer queue and reset reveal", () => {
    const orchestrator = new PictureRevealOrchestratorService();
    const session = createSessionWithPictureQuiz();
    orchestrator.startRound(session);
    session.buzzerQueue.register("player-1", "Marta", Date.now());
    orchestrator.revealMore(session);

    const secondView = orchestrator.advanceToNextQuestion(session);

    expect(secondView.imageUrl).toBe("https://example.com/two.png");
    expect(session.buzzerQueue.toSnapshot()).toHaveLength(0);
    expect(session.pictureRevealPercent).toBe(0);
  });

  it("reports no next question once the last one has been presented", () => {
    const orchestrator = new PictureRevealOrchestratorService();
    const session = createSessionWithPictureQuiz();
    orchestrator.startRound(session);
    orchestrator.advanceToNextQuestion(session);

    expect(orchestrator.hasNextQuestion(session)).toBe(false);
  });

  it("bumps the moderator-driven reveal by the configured step, clamped to 100", () => {
    const orchestrator = new PictureRevealOrchestratorService();
    const session = createSessionWithPictureQuiz({ revealStepPercent: 40 });
    orchestrator.startRound(session);

    expect(orchestrator.revealMore(session)).toBe(40);
    expect(orchestrator.revealMore(session)).toBe(80);
    expect(orchestrator.revealMore(session)).toBe(100);
  });

  it("rebuilds the current question's view without mutating state, for rejoin", () => {
    const orchestrator = new PictureRevealOrchestratorService();
    const session = createSessionWithPictureQuiz();
    orchestrator.startRound(session);

    const view = orchestrator.currentQuestionView(session);

    expect(view?.imageUrl).toBe("https://example.com/one.png");
    expect(session.activeQuestionIndex).toBe(0);
  });

  it("returns null for currentQuestionView before the round has started", () => {
    const orchestrator = new PictureRevealOrchestratorService();
    const session = createSessionWithPictureQuiz();

    expect(orchestrator.currentQuestionView(session)).toBeNull();
  });
});
