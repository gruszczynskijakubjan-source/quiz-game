import { describe, expect, it } from "vitest";
import {
  CHRISTMAS_EVE_THEME_ID,
  CLASSIC_QUIZ_GAME_MODE_ID,
  GUESS_THE_PICTURE_GAME_MODE_ID,
  GUESS_THE_MUSIC_GAME_MODE_ID,
  classicQuizAnswerKeySchema,
  guessTheMusicAnswerKeySchema,
  guessThePictureAnswerKeySchema,
  familiadaAnswerKeySchema,
  quizSchema,
} from "@quiz-game/contracts";
import { QUIZ_LIBRARY } from "./quiz-library.js";
import { createFamiliadaLibraryQuiz } from "./quizzes/familiada.js";

const MIN_QUESTIONS_PER_QUIZ = 20;
const MAX_QUESTIONS_PER_QUIZ = 22;
const MIN_PICTURES_PER_ROUND = 10;
const ANSWER_SLOTS = 4;
const MIN_FAMILIADA_BOARDS = 100;
const MAX_SURVEY_TOTAL = 105;
const FAR_END = 0.999;

const SPECIAL_ENTRY_IDS = new Set([
  "library-familiada",
  "library-music-classical",
  "library-music-games",
  "library-music-films",
  "library-music-cartoons",
  "library-christmas",
]);
const standardEntries = QUIZ_LIBRARY.filter((entry) => !SPECIAL_ENTRY_IDS.has(entry.id));
/** Questions only, with no picture rounds after them. */
const christmasEntries = QUIZ_LIBRARY.filter((entry) => entry.id === "library-christmas");

describe("quiz library", () => {
  it("offers seven themed quizzes plus Familiada and a music quiz", () => {
    expect(standardEntries).toHaveLength(7);
    expect(QUIZ_LIBRARY.some((entry) => entry.id === "library-familiada")).toBe(true);
    expect(QUIZ_LIBRARY.some((entry) => entry.id === "library-music-classical")).toBe(true);
  });

  it("plays every music fragment from Wikimedia as an mp3, each with an answer", () => {
    const quiz = QUIZ_LIBRARY.find((entry) => entry.id === "library-music-classical")?.createQuiz();
    const [round] = quiz?.rounds ?? [];

    expect(round?.gameModeId).toBe(GUESS_THE_MUSIC_GAME_MODE_ID);
    for (const question of round?.questions ?? []) {
      const key = guessTheMusicAnswerKeySchema.parse(question.answerKey);
      expect(key.audioUrl).toMatch(/^https:\/\/upload\.wikimedia\.org\/.+\.mp3$/);
      expect(key.answer.length).toBeGreaterThan(0);
    }
  });

  it.each([
    ["library-music-games", "games"],
    ["library-music-films", "films"],
    ["library-music-cartoons", "cartoons"],
  ])("%s plays the app's own mp3 clips, each from the start", (id, folder) => {
    const quiz = QUIZ_LIBRARY.find((entry) => entry.id === id)?.createQuiz();
    const [round] = quiz?.rounds ?? [];
    const clipUrl = new RegExp(`^http://localhost/music/${folder}/[a-z0-9-]+\\.mp3$`);

    expect(round?.gameModeId).toBe(GUESS_THE_MUSIC_GAME_MODE_ID);
    expect(round?.questions.length).toBeGreaterThanOrEqual(MIN_QUESTIONS_PER_QUIZ);
    for (const question of round?.questions ?? []) {
      const key = guessTheMusicAnswerKeySchema.parse(question.answerKey);
      expect(key.audioUrl).toMatch(clipUrl);
      expect(key.startSeconds).toBe(0);
    }
  });

  it.each(QUIZ_LIBRARY.map((entry) => [entry.title, entry] as const))(
    "%s is a valid quiz the server will accept",
    (_title, entry) => {
      expect(() => quizSchema.parse(entry.createQuiz())).not.toThrow();
    },
  );

  it.each(standardEntries.map((entry) => [entry.title, entry] as const))(
    "%s has 20–22 questions, then at least 10 blur and 10 mosaic pictures",
    (_title, entry) => {
      const [classic, blur, mosaic] = entry.createQuiz().rounds;

      expect(classic?.gameModeId).toBe(CLASSIC_QUIZ_GAME_MODE_ID);
      const questionCount = classic?.questions.length ?? 0;
      expect(questionCount).toBeGreaterThanOrEqual(MIN_QUESTIONS_PER_QUIZ);
      expect(questionCount).toBeLessThanOrEqual(MAX_QUESTIONS_PER_QUIZ);
      expect(blur?.gameModeId).toBe(GUESS_THE_PICTURE_GAME_MODE_ID);
      expect(blur?.modeConfig).toMatchObject({ revealStyle: "blur" });
      expect(blur?.questions.length).toBeGreaterThanOrEqual(MIN_PICTURES_PER_ROUND);
      expect(mosaic?.modeConfig).toMatchObject({ revealStyle: "mosaic" });
      expect(mosaic?.questions.length).toBeGreaterThanOrEqual(MIN_PICTURES_PER_ROUND);
    },
  );

  it("offers a Christmas quiz of at least 20 questions in its own theme", () => {
    const [christmas] = christmasEntries;
    const rounds = christmas?.createQuiz().rounds ?? [];

    expect(christmas?.theme?.id).toBe(CHRISTMAS_EVE_THEME_ID);
    expect(rounds).toHaveLength(1);
    expect(rounds[0]?.questions.length).toBeGreaterThanOrEqual(MIN_QUESTIONS_PER_QUIZ);
  });

  it.each([...standardEntries, ...christmasEntries].map((entry) => [entry.title, entry] as const))(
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

      // Within one of each other: 22 questions split 6/6/5/5.
      expect(Math.max(...slotCounts) - Math.min(...slotCounts)).toBeLessThanOrEqual(1);
    },
  );

  it.each(standardEntries.map((entry) => [entry.title, entry] as const))(
    "%s pictures are the app's own, so picture rounds work offline",
    (_title, entry) => {
      const pictureQuestions = entry
        .createQuiz()
        .rounds.slice(1)
        .flatMap((round) => round.questions);

      for (const question of pictureQuestions) {
        const key = guessThePictureAnswerKeySchema.parse(question.answerKey);
        expect(key.imageUrl).toMatch(/^http:\/\/localhost\/pictures\//);
      }
    },
  );

  it("offers at least 100 real Familiada boards, each a survey of 100 people", () => {
    const [round] = createFamiliadaLibraryQuiz().rounds;
    const boards = round?.questions ?? [];

    expect(boards.length).toBeGreaterThanOrEqual(MIN_FAMILIADA_BOARDS);
    for (const board of boards) {
      const { answers } = familiadaAnswerKeySchema.parse(board.answerKey);
      const total = answers.reduce((sum, answer) => sum + answer.points, 0);
      // The source rounds each answer, so a board can come out a little over 100.
      expect(total).toBeLessThanOrEqual(MAX_SURVEY_TOTAL);
    }
  });

  it("shuffles the Familiada boards for each game", () => {
    const first = createFamiliadaLibraryQuiz(() => 0).rounds[0]?.questions[0]?.prompt;
    const other = createFamiliadaLibraryQuiz(() => FAR_END).rounds[0]?.questions[0]?.prompt;

    expect(first).not.toBe(other);
  });
});
