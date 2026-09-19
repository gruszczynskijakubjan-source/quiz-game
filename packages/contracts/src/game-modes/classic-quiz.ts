import { z } from "zod";

/**
 * The mode-specific `modeConfig`/`answerKey` shapes for the "classic-quiz"
 * entry in docs/04-game-modes-catalog.md — the buzz-in-then-ABCD core flow
 * from docs/00-assumptions.md §3.4, with no mode-specific twist on top.
 */
export const CLASSIC_QUIZ_GAME_MODE_ID = "classic-quiz" as const;

const DEFAULT_BUZZ_IN_TIMEOUT_MS = 15_000;
const DEFAULT_ABCD_TIMEOUT_MS = 20_000;
const MIN_ANSWER_OPTIONS = 2;
const MAX_ANSWER_OPTIONS = 4;

export const classicQuizModeConfigSchema = z.object({
  /** How long the buzz-in phase waits before auto-opening ABCD, when abcdOpensAutomatically is true. */
  buzzInTimeoutMs: z.number().int().positive().default(DEFAULT_BUZZ_IN_TIMEOUT_MS),
  /** How long the ABCD phase stays open before auto-closing. */
  abcdTimeoutMs: z.number().int().positive().default(DEFAULT_ABCD_TIMEOUT_MS),
  /** Whether ABCD opens on its own after buzzInTimeoutMs, or only when the moderator triggers it (docs/00-assumptions.md §3.5). Defaults to manual — a moderator can still opt into the timer per-round. */
  abcdOpensAutomatically: z.boolean().default(false),
  /**
   * Whether the ABCD phase closes on its own after abcdTimeoutMs, or stays
   * open until the moderator closes it — independent of abcdOpensAutomatically,
   * since a moderator may want ABCD to open by itself but never force-close
   * mid-answer, or vice versa. Both flags false makes the round fully
   * untimed: no countdown ever appears, and every transition waits on the
   * moderator.
   */
  abcdClosesAutomatically: z.boolean().default(true),
});
export type ClassicQuizModeConfig = z.infer<typeof classicQuizModeConfigSchema>;

export const classicQuizAnswerKeySchema = z.object({
  options: z.array(z.string().min(1)).min(MIN_ANSWER_OPTIONS).max(MAX_ANSWER_OPTIONS),
  correctOptionIndex: z.number().int().nonnegative(),
});
export type ClassicQuizAnswerKey = z.infer<typeof classicQuizAnswerKeySchema>;
