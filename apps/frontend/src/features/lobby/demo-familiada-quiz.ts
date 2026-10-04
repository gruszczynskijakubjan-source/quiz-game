import {
  FAMILIADA_GAME_MODE_ID,
  familiadaModeConfigSchema,
  type FamiliadaAnswerKey,
  type Quiz,
} from "@quiz-game/contracts";

/**
 * A ready-to-play "familiada" quiz long enough to show the whole game —
 * the title music before the first question, the shorter sting before
 * each of the rest, face-offs, strikes and steals across several boards.
 * One question was not enough to demonstrate any of that: the sting
 * "before every question after the first" never had a question to play
 * before. Written in Polish, since the show being imitated is Polish.
 *
 * There's no creator authoring UI for familiada yet, so this demo quiz
 * (and hand-written quiz files) are the only way to play it today.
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
            prompt: "Co można znaleźć w kuchni?",
            answerKey: {
              answers: [
                { text: "Lodówka", points: 34 },
                { text: "Kuchenka", points: 27 },
                { text: "Zlew", points: 16 },
                { text: "Stół", points: 11 },
                { text: "Czajnik", points: 7 },
                { text: "Mikrofala", points: 5 },
              ],
            } satisfies FamiliadaAnswerKey,
          },
          {
            id: "demo-familiada-question-2",
            orderIndex: 1,
            prompt: "Co zabierasz ze sobą na plażę?",
            answerKey: {
              answers: [
                { text: "Ręcznik", points: 31 },
                { text: "Krem z filtrem", points: 24 },
                { text: "Kostium", points: 17 },
                { text: "Okulary", points: 12 },
                { text: "Parasol", points: 9 },
                { text: "Książka", points: 7 },
              ],
            } satisfies FamiliadaAnswerKey,
          },
          {
            id: "demo-familiada-question-3",
            orderIndex: 2,
            prompt: "Za co ludzie najczęściej przepraszają?",
            answerKey: {
              answers: [
                { text: "Spóźnienie", points: 36 },
                { text: "Pomyłka", points: 22 },
                { text: "Potrącenie", points: 18 },
                { text: "Kłótnia", points: 14 },
                { text: "Hałas", points: 10 },
              ],
            } satisfies FamiliadaAnswerKey,
          },
          {
            id: "demo-familiada-question-4",
            orderIndex: 3,
            prompt: "Zwierzę, które kojarzy się z polską wsią",
            answerKey: {
              answers: [
                { text: "Krowa", points: 38 },
                { text: "Kura", points: 21 },
                { text: "Koń", points: 16 },
                { text: "Świnia", points: 13 },
                { text: "Bocian", points: 8 },
                { text: "Kot", points: 4 },
              ],
            } satisfies FamiliadaAnswerKey,
          },
          {
            id: "demo-familiada-question-5",
            orderIndex: 4,
            prompt: "Co robisz zaraz po przebudzeniu?",
            answerKey: {
              answers: [
                { text: "Wyłączam budzik", points: 29 },
                { text: "Sprawdzam telefon", points: 25 },
                { text: "Idę do łazienki", points: 19 },
                { text: "Piję kawę", points: 14 },
                { text: "Przeciągam się", points: 8 },
                { text: "Śpię dalej", points: 5 },
              ],
            } satisfies FamiliadaAnswerKey,
          },
        ],
      },
    ],
  };
}
