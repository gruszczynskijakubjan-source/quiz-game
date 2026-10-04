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
  readonly emoji: string;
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

/** One picture: the emoji drawn on the card, and what counts as a right guess. */
export function p(emoji: string, answer: string): LibraryPicture {
  return { emoji, answer };
}

export interface LibraryQuizDefinition {
  readonly id: string;
  readonly title: string;
  readonly questions: ReadonlyArray<LibraryQuestion>;
  readonly blurPictures: ReadonlyArray<LibraryPicture>;
  readonly mosaicPictures: ReadonlyArray<LibraryPicture>;
  /** Two background colours for the picture cards, in the quiz's theme's mood. */
  readonly pictureBackdrop: readonly [string, string];
}

const ANSWER_SLOTS = 4;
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
 * A picture card as an inline SVG: one large emoji on a two-tone
 * gradient. Inline rather than a link to a photo so the quiz works on a
 * LAN with no internet, can never go stale, and carries no third-party
 * image rights. The emoji is drawn by whatever emoji font the viewing
 * device has, so it looks native on every phone.
 */
function pictureCard(emoji: string, [from, to]: readonly [string, string]): string {
  const svg =
    `<svg xmlns="http://www.w3.org/2000/svg" width="800" height="600" viewBox="0 0 800 600">` +
    `<defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1">` +
    `<stop offset="0" stop-color="${from}"/><stop offset="1" stop-color="${to}"/>` +
    `</linearGradient></defs>` +
    `<rect width="800" height="600" fill="url(#g)"/>` +
    `<text x="400" y="320" text-anchor="middle" dominant-baseline="middle" font-size="380" ` +
    `font-family="'Apple Color Emoji','Segoe UI Emoji','Noto Color Emoji',sans-serif">${emoji}</text>` +
    `</svg>`;

  return `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`;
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
        imageUrl: pictureCard(picture.emoji, definition.pictureBackdrop),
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
 * moves between them with the round switcher.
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
      pictureRound(definition, "blur", definition.blurPictures, BLUR_ROUND_INDEX),
      pictureRound(definition, "mosaic", definition.mosaicPictures, MOSAIC_ROUND_INDEX),
    ],
  };
}
