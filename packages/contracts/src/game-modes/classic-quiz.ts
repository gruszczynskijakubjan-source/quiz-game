import { z } from "zod";

/**
 * The mode-specific `modeConfig`/`answerKey` shapes for the "classic-quiz"
 * entry in docs/04-game-modes-catalog.md — the buzz-in-then-ABCD core flow
 * from docs/00-assumptions.md §3.4, with no mode-specific twist on top.
 */
export const CLASSIC_QUIZ_GAME_MODE_ID = "classic-quiz" as const;

const DEFAULT_ABCD_TIMEOUT_MS = 20_000;
const MIN_ANSWER_OPTIONS = 2;
const MAX_ANSWER_OPTIONS = 4;

export const classicQuizModeConfigSchema = z.object({
  abcdTimeoutMs: z.number().int().positive().default(DEFAULT_ABCD_TIMEOUT_MS),
  abcdOpensAutomatically: z.boolean().default(true),
});
export type ClassicQuizModeConfig = z.infer<typeof classicQuizModeConfigSchema>;

export const classicQuizAnswerKeySchema = z.object({
  options: z.array(z.string().min(1)).min(MIN_ANSWER_OPTIONS).max(MAX_ANSWER_OPTIONS),
  correctOptionIndex: z.number().int().nonnegative(),
});
export type ClassicQuizAnswerKey = z.infer<typeof classicQuizAnswerKeySchema>;
