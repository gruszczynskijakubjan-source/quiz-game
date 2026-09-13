import {
  CLASSIC_QUIZ_GAME_MODE_ID,
  classicQuizModeConfigSchema,
  type ClassicQuizAnswerKey,
  type Round,
} from "@quiz-game/contracts";

const FIRST_OPTION_INDEX = 0;
const DEMO_BUZZ_IN_TIMEOUT_MS = 15_000;
const DEMO_ABCD_TIMEOUT_MS = 20_000;

/**
 * Stand-in round content used until the quiz creator's content can actually
 * be persisted and loaded (no database is wired yet — see
 * docs/11-deployment.md §4 and the README's "not yet wired" list).
 * RoundOrchestratorService reads from this so the buzz -> score -> next
 * question loop is real and testable today; swapping it for a real
 * `quiz.getRound` lookup later only touches how a session's round is
 * chosen, not how it's played.
 */
export function createDemoRound(): Round {
  return {
    id: "demo-round-1",
    gameModeId: CLASSIC_QUIZ_GAME_MODE_ID,
    orderIndex: 0,
    modeConfig: classicQuizModeConfigSchema.parse({
      buzzInTimeoutMs: DEMO_BUZZ_IN_TIMEOUT_MS,
      abcdTimeoutMs: DEMO_ABCD_TIMEOUT_MS,
      abcdOpensAutomatically: true,
    }),
    questions: [
      {
        id: "demo-question-1",
        orderIndex: 0,
        prompt: 'Which element has the chemical symbol "Fe"?',
        answerKey: {
          options: ["Iron", "Copper", "Tin", "Lead"],
          correctOptionIndex: FIRST_OPTION_INDEX,
        } satisfies ClassicQuizAnswerKey,
      },
      {
        id: "demo-question-2",
        orderIndex: 1,
        prompt: "Which planet is known as the Red Planet?",
        answerKey: {
          options: ["Venus", "Mars", "Jupiter"],
          correctOptionIndex: 1,
        } satisfies ClassicQuizAnswerKey,
      },
      {
        id: "demo-question-3",
        orderIndex: 2,
        prompt: "What animal is shown in the picture?",
        mediaUrl: "https://upload.wikimedia.org/wikipedia/commons/3/3a/Cat03.jpg",
        answerKey: {
          options: ["Cat", "Dog", "Rabbit", "Fox"],
          correctOptionIndex: FIRST_OPTION_INDEX,
        } satisfies ClassicQuizAnswerKey,
      },
    ],
  };
}
