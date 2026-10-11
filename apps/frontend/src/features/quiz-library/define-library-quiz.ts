import {
  CLASSIC_QUIZ_GAME_MODE_ID,
  GUESS_THE_PICTURE_GAME_MODE_ID,
  classicQuizModeConfigSchema,
  guessThePictureModeConfigSchema,
  type ClassicQuizAnswerKey,
  type GuessThePictureAnswerKey,
  type Quiz,
  type RevealStyle,
  type Round,
} from "@quiz-game/contracts";
import { shareableOrigin } from "../../app/network-origin.js";

/**
 * Helpers for writing the predefined quizzes (./quizzes/*.ts) as plain
 * lists of questions, so each quiz file reads as content rather than as
 * round and answer-key plumbing.
 */

export interface LibraryQuestion {
  readonly prompt: string;
  readonly correct: string;
  readonly wrong: readonly [string, string, string];
}

export interface LibraryPicture {
  /**
   * A photo on Wikimedia Commons, under a free licence — see
   * picture-credits.md — or a path to one of the app's own pictures in
   * public/pictures (film stills for private use, never published).
   */
  readonly imageUrl: string;
  readonly answer: string;
}

/** One classic question: the right answer first, then three wrong ones. */
export function q(
  prompt: string,
  correct: string,
  wrong: readonly [string, string, string],
): LibraryQuestion {
  return { prompt, correct, wrong };
}

/** One picture: the photo to reveal, and what counts as a right guess. */
export function p(imageUrl: string, answer: string): LibraryPicture {
  return { imageUrl, answer };
}

export interface LibraryQuizDefinition {
  readonly id: string;
  readonly title: string;
  readonly questions: ReadonlyArray<LibraryQuestion>;
  readonly blurPictures: ReadonlyArray<LibraryPicture>;
  readonly mosaicPictures: ReadonlyArray<LibraryPicture>;
}

const ANSWER_SLOTS = 4;
/** Where the frontend serves its own pictures from (apps/frontend/public). */
const LOCAL_PICTURE_PREFIX = "/";
/** Stands in for the page's origin where there is no page (unit tests). */
const FALLBACK_ORIGIN = "http://localhost";
const PICTURE_PROMPT = "Co przedstawia obrazek?";

/**
 * Places the right answer in a different slot from question to question.
 * Writing every question with the right answer first keeps the quiz files
 * easy to check, but shipping them that way would make A always correct;
 * rotating by position spreads it evenly over A–D, and stays the same on
 * every run, so a moderator can rely on it.
 */
function toAnswerKey(question: LibraryQuestion, position: number): ClassicQuizAnswerKey {
  const correctOptionIndex = position % ANSWER_SLOTS;
  const options = [...question.wrong];
  options.splice(correctOptionIndex, 0, question.correct);

  return { options, correctOptionIndex };
}

/**
 * The server only accepts absolute image URLs, and every phone in the game
 * loads the picture itself — so a picture of the app's own is addressed by
 * the machine's network address, never by `localhost`.
 */
function absoluteImageUrl(imageUrl: string): string {
  if (!imageUrl.startsWith(LOCAL_PICTURE_PREFIX)) {
    return imageUrl;
  }
  const origin = typeof window === "undefined" ? FALLBACK_ORIGIN : shareableOrigin();
  return origin + imageUrl;
}

function pictureRound(
  definition: LibraryQuizDefinition,
  revealStyle: RevealStyle,
  pictures: ReadonlyArray<LibraryPicture>,
  orderIndex: number,
): Round {
  return {
    id: `${definition.id}-${revealStyle}`,
    gameModeId: GUESS_THE_PICTURE_GAME_MODE_ID,
    orderIndex,
    modeConfig: guessThePictureModeConfigSchema.parse({ revealMode: "moderator", revealStyle }),
    questions: pictures.map((picture, index) => ({
      id: `${definition.id}-${revealStyle}-${index + 1}`,
      orderIndex: index,
      prompt: PICTURE_PROMPT,
      answerKey: {
        imageUrl: absoluteImageUrl(picture.imageUrl),
        answer: picture.answer,
      } satisfies GuessThePictureAnswerKey,
    })),
  };
}

const CLASSIC_ROUND_INDEX = 0;
const BLUR_ROUND_INDEX = 1;
const MOSAIC_ROUND_INDEX = 2;

/**
 * A library quiz is three rounds: the twenty questions, then a picture
 * round revealed by blur, then one revealed tile by tile. The moderator
 * moves between them with the round switcher. A quiz with no pictures
 * (cartoon stills aren't free to use) is just its questions.
 */
export function buildLibraryQuiz(definition: LibraryQuizDefinition): Quiz {
  return {
    id: definition.id,
    title: definition.title,
    rounds: [
      {
        id: `${definition.id}-classic`,
        gameModeId: CLASSIC_QUIZ_GAME_MODE_ID,
        orderIndex: CLASSIC_ROUND_INDEX,
        modeConfig: classicQuizModeConfigSchema.parse({}),
        questions: definition.questions.map((question, index) => ({
          id: `${definition.id}-q${index + 1}`,
          orderIndex: index,
          prompt: question.prompt,
          answerKey: toAnswerKey(question, index),
        })),
      },
      ...(definition.blurPictures.length > 0
        ? [pictureRound(definition, "blur", definition.blurPictures, BLUR_ROUND_INDEX)]
        : []),
      ...(definition.mosaicPictures.length > 0
        ? [pictureRound(definition, "mosaic", definition.mosaicPictures, MOSAIC_ROUND_INDEX)]
        : []),
    ],
  };
}
