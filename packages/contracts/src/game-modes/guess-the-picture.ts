import { z } from "zod";

/**
 * The mode-specific `modeConfig`/`answerKey` shapes for the
 * "guess-the-picture" entry in docs/04-game-modes-catalog.md: an image
 * reveals gradually until a player buzzes in with the right answer,
 * judged by the moderator the same way classic-quiz's buzz-in flow is —
 * see game-modes/classic-quiz.ts for that sibling mode.
 */
export const GUESS_THE_PICTURE_GAME_MODE_ID = "guess-the-picture" as const;

const DEFAULT_REVEAL_DURATION_MS = 30_000;
const DEFAULT_REVEAL_STEP_PERCENT = 10;
const MIN_REVEAL_STEP_PERCENT = 1;
const MAX_REVEAL_STEP_PERCENT = 100;

/**
 * Who drives the reveal forward: a countdown the round itself runs
 * ("timer"), or the moderator clicking through it by hand ("moderator") —
 * the two configuration styles the requirements call for.
 */
export const revealModeSchema = z.enum(["timer", "moderator"]);
export type RevealMode = z.infer<typeof revealModeSchema>;

/**
 * How the image transitions from hidden to fully visible: "blur" eases a
 * blur filter to zero across the whole image at once; "mosaic" starts
 * fully hidden and reveals random tiles one at a time until the whole
 * grid is uncovered — closer to a literal "reveals piece by piece" than a
 * single easing blur, and the second reveal style the requirements ask
 * for alongside it.
 */
export const revealStyleSchema = z.enum(["blur", "mosaic"]);
export type RevealStyle = z.infer<typeof revealStyleSchema>;

export const guessThePictureModeConfigSchema = z.object({
  revealMode: revealModeSchema.default("moderator"),
  revealStyle: revealStyleSchema.default("blur"),
  /** How long a "timer" reveal takes to go from 0% to 100%, in ms. */
  revealDurationMs: z.number().int().positive().default(DEFAULT_REVEAL_DURATION_MS),
  /** How many percentage points each moderator click reveals, in "moderator" mode. */
  revealStepPercent: z
    .number()
    .int()
    .min(MIN_REVEAL_STEP_PERCENT)
    .max(MAX_REVEAL_STEP_PERCENT)
    .default(DEFAULT_REVEAL_STEP_PERCENT),
});
export type GuessThePictureModeConfig = z.infer<typeof guessThePictureModeConfigSchema>;

export const guessThePictureAnswerKeySchema = z.object({
  imageUrl: z.string().url(),
  /** Judged by the moderator via the same buzz-in resolution flow classic-quiz uses — never sent to players, matching how classic-quiz never reveals correctOptionIndex either. */
  answer: z.string().min(1),
});
export type GuessThePictureAnswerKey = z.infer<typeof guessThePictureAnswerKeySchema>;
