import {
  GUESS_THE_PICTURE_GAME_MODE_ID,
  guessThePictureModeConfigSchema,
  type GuessThePictureAnswerKey,
  type GuessThePictureModeConfig,
  type Quiz,
  type RevealStyle,
} from "@quiz-game/contracts";

const DEMO_REVEAL_DURATION_MS = 20_000;

/**
 * A ready-to-play "guess-the-picture" quiz for trying the mode without
 * first authoring one in the creator or hand-writing a quiz file — one
 * question (docs/04-game-modes-catalog.md), the same way the classic-quiz
 * demo round (apps/backend's demo-round.ts) lets a moderator try that mode
 * with zero setup. revealStyle lives on the round, not the question, so
 * trying both reveal styles means two demo quizzes rather than two
 * questions in the same one. The reveal timing/step defaults to a 20s
 * auto-timer but is overridable — CreateOrJoinPanel's picture-round
 * settings let a moderator configure this (or switch to moderator-stepped
 * reveal) before ever starting the session, matching what
 * moderator.updatePictureModeConfig lets them change live once it has.
 */
export function createDemoPictureQuiz(
  revealStyle: RevealStyle,
  modeConfigOverride: Partial<Omit<GuessThePictureModeConfig, "revealStyle">> = {},
): Quiz {
  return {
    id: `demo-picture-quiz-${revealStyle}`,
    title: `Guess the Picture — ${revealStyle} (Demo)`,
    rounds: [
      {
        id: `demo-picture-round-${revealStyle}`,
        gameModeId: GUESS_THE_PICTURE_GAME_MODE_ID,
        orderIndex: 0,
        modeConfig: guessThePictureModeConfigSchema.parse({
          revealMode: "timer",
          revealDurationMs: DEMO_REVEAL_DURATION_MS,
          ...modeConfigOverride,
          revealStyle,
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
