import {
  FAMILIADA_GAME_MODE_ID,
  familiadaModeConfigSchema,
  type FamiliadaAnswerKey,
  type Quiz,
} from "@quiz-game/contracts";

/**
 * A ready-to-play "familiada" quiz for trying the mode without first
 * authoring one — one survey question with a four-slot board, the same
 * zero-setup convenience the guess-the-picture demo buttons give
 * (demo-picture-quiz.ts). There's no creator authoring UI for familiada
 * yet, so this demo quiz (and hand-written quiz files) are the only way to
 * play it today.
 */
export function createDemoFamiliadaQuiz(): Quiz {
  return {
    id: "demo-familiada-quiz",
    title: "Familiada (Demo)",
    rounds: [
      {
        id: "demo-familiada-round",
        gameModeId: FAMILIADA_GAME_MODE_ID,
        orderIndex: 0,
        modeConfig: familiadaModeConfigSchema.parse({}),
        questions: [
          {
            id: "demo-familiada-question-1",
            orderIndex: 0,
            prompt: "Name something you'd find in a kitchen",
            answerKey: {
              answers: [
                { text: "Stove", points: 40 },
                { text: "Refrigerator", points: 30 },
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
