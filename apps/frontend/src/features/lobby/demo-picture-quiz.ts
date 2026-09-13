import {
  GUESS_THE_PICTURE_GAME_MODE_ID,
  guessThePictureModeConfigSchema,
  type GuessThePictureAnswerKey,
  type Quiz,
} from "@quiz-game/contracts";

const DEMO_REVEAL_DURATION_MS = 20_000;

/**
 * A ready-to-play "guess-the-picture" quiz for trying the mode without
 * first authoring one in the creator or hand-writing a quiz file — one
 * question, revealed gradually over a fixed timer (docs/04-game-modes-catalog.md),
 * the same way the classic-quiz demo round (apps/backend's demo-round.ts)
 * lets a moderator try that mode with zero setup.
 */
export function createDemoPictureQuiz(): Quiz {
  return {
    id: "demo-picture-quiz",
    title: "Guess the Picture (Demo)",
    rounds: [
      {
        id: "demo-picture-round-1",
        gameModeId: GUESS_THE_PICTURE_GAME_MODE_ID,
        orderIndex: 0,
        modeConfig: guessThePictureModeConfigSchema.parse({
          revealMode: "timer",
          revealDurationMs: DEMO_REVEAL_DURATION_MS,
        }),
        questions: [
          {
            id: "demo-picture-question-1",
            orderIndex: 0,
            prompt: "Guess the picture",
            answerKey: {
              imageUrl: "https://upload.wikimedia.org/wikipedia/commons/3/3a/Cat03.jpg",
              answer: "A cat",
            } satisfies GuessThePictureAnswerKey,
          },
        ],
      },
    ],
  };
}
