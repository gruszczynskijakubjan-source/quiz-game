import {
  CLASSIC_QUIZ_GAME_MODE_ID,
  classicQuizModeConfigSchema,
  type ClassicQuizAnswerKey,
  type Quiz,
} from "@quiz-game/contracts";

const FIRST_OPTION_INDEX = 0;

/**
 * A ready-to-play "classic quiz" for trying the mode without first
 * authoring one — the frontend-buildable sibling of demo-picture-quiz.ts
 * and demo-familiada-quiz.ts. Classic quiz already has a zero-setup path
 * (omitting `quiz` at session creation plays the backend's own demo round,
 * apps/backend/src/game/domain/demo-round.ts), but moderator.loadQuiz
 * requires an explicit `quiz` — this exists so a themed classic-quiz demo
 * (themed-demo-quizzes.ts) can be loaded mid-session too, not just at
 * session creation.
 */
export function createDemoClassicQuiz(): Quiz {
  return {
    id: "demo-classic-quiz",
    title: "Classic Quiz (Demo)",
    rounds: [
      {
        id: "demo-classic-round",
        gameModeId: CLASSIC_QUIZ_GAME_MODE_ID,
        orderIndex: 0,
        modeConfig: classicQuizModeConfigSchema.parse({}),
        questions: [
          {
            id: "demo-classic-question-1",
            orderIndex: 0,
            prompt: 'Which element has the chemical symbol "Fe"?',
            answerKey: {
              options: ["Iron", "Copper", "Tin", "Lead"],
              correctOptionIndex: FIRST_OPTION_INDEX,
            } satisfies ClassicQuizAnswerKey,
          },
          {
            id: "demo-classic-question-2",
            orderIndex: 1,
            prompt: "Which planet is known as the Red Planet?",
            answerKey: {
              options: ["Venus", "Mars", "Jupiter"],
              correctOptionIndex: 1,
            } satisfies ClassicQuizAnswerKey,
          },
        ],
      },
    ],
  };
}
