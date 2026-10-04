import { describe, expect, it } from "vitest";
import {
  CLASSIC_QUIZ_GAME_MODE_ID,
  GUESS_THE_PICTURE_GAME_MODE_ID,
  classicQuizAnswerKeySchema,
  guessThePictureAnswerKeySchema,
  quizSchema,
} from "@quiz-game/contracts";
import { QUIZ_LIBRARY } from "./quiz-library.js";

const QUESTIONS_PER_QUIZ = 20;
const PICTURES_PER_ROUND = 10;
const ANSWER_SLOTS = 4;

const standardEntries = QUIZ_LIBRARY.filter((entry) => entry.id !== "library-familiada");

describe("quiz library", () => {
  it("offers six themed quizzes plus Familiada", () => {
    expect(standardEntries).toHaveLength(6);
    expect(QUIZ_LIBRARY.some((entry) => entry.id === "library-familiada")).toBe(true);
  });

  it.each(QUIZ_LIBRARY.map((entry) => [entry.title, entry] as const))(
    "%s is a valid quiz the server will accept",
    (_title, entry) => {
      expect(() => quizSchema.parse(entry.createQuiz())).not.toThrow();
    },
  );

  it.each(standardEntries.map((entry) => [entry.title, entry] as const))(
    "%s has 20 questions, then 10 blur and 10 mosaic pictures",
    (_title, entry) => {
      const [classic, blur, mosaic] = entry.createQuiz().rounds;

      expect(classic?.gameModeId).toBe(CLASSIC_QUIZ_GAME_MODE_ID);
      expect(classic?.questions).toHaveLength(QUESTIONS_PER_QUIZ);
      expect(blur?.gameModeId).toBe(GUESS_THE_PICTURE_GAME_MODE_ID);
      expect(blur?.modeConfig).toMatchObject({ revealStyle: "blur" });
      expect(blur?.questions).toHaveLength(PICTURES_PER_ROUND);
      expect(mosaic?.modeConfig).toMatchObject({ revealStyle: "mosaic" });
      expect(mosaic?.questions).toHaveLength(PICTURES_PER_ROUND);
    },
  );

  it.each(standardEntries.map((entry) => [entry.title, entry] as const))(
    "%s spreads the right answer evenly over A–D with no duplicate options",
    (_title, entry) => {
      const [classic] = entry.createQuiz().rounds;
      const slotCounts = new Array<number>(ANSWER_SLOTS).fill(0);

      for (const question of classic?.questions ?? []) {
        const key = classicQuizAnswerKeySchema.parse(question.answerKey);
        expect(key.options).toHaveLength(ANSWER_SLOTS);
        expect(new Set(key.options).size).toBe(ANSWER_SLOTS);
        slotCounts[key.correctOptionIndex] = (slotCounts[key.correctOptionIndex] ?? 0) + 1;
      }

      expect(slotCounts).toEqual([5, 5, 5, 5]);
    },
  );

  it.each(standardEntries.map((entry) => [entry.title, entry] as const))(
    "%s pictures are self-contained images, so they work offline",
    (_title, entry) => {
      const pictureQuestions = entry
        .createQuiz()
        .rounds.slice(1)
        .flatMap((round) => round.questions);

      for (const question of pictureQuestions) {
        const key = guessThePictureAnswerKeySchema.parse(question.answerKey);
        expect(key.imageUrl.startsWith("data:image/svg+xml")).toBe(true);
      }
    },
  );
});
