import { z } from "zod";

/**
 * The mode-specific `modeConfig`/`answerKey` shapes for "familiada"
 * (docs/04-game-modes-catalog.md) — the Family Feud format: a survey
 * question has a ranked board of answers, each worth points. A player
 * buzzes in to claim the first guess (reusing the same BuzzerQueue every
 * other mode does); a correct guess reveals that slot and hands their team
 * "control" of the board — the moderator keeps revealing correct guesses or
 * recording misses (a "strike") without needing another buzz-in, until
 * either the whole board is revealed or three strikes accumulate. Three
 * strikes opens a single "steal" attempt for the other team: one guess at
 * any remaining slot wins the whole pot for the question.
 */
export const FAMILIADA_GAME_MODE_ID = "familiada" as const;

const DEFAULT_BUZZ_IN_TIMEOUT_MS = 15_000;
const MIN_ANSWERS = 2;
const MAX_ANSWERS = 8;
export const MAX_FAMILIADA_STRIKES = 3;

export const familiadaModeConfigSchema = z.object({
  /** How long the board waits for someone to buzz in before the moderator has to move on manually — there's no auto-open/auto-close beyond this, since familiada has no ABCD-style follow-up phase. */
  buzzInTimeoutMs: z.number().int().positive().default(DEFAULT_BUZZ_IN_TIMEOUT_MS),
});
export type FamiliadaModeConfig = z.infer<typeof familiadaModeConfigSchema>;

/** One board slot — ranked highest-points-first by convention, though nothing enforces the order at runtime. */
export const familiadaBoardAnswerSchema = z.object({
  text: z.string().min(1),
  points: z.number().int().positive(),
});
export type FamiliadaBoardAnswer = z.infer<typeof familiadaBoardAnswerSchema>;

export const familiadaAnswerKeySchema = z.object({
  answers: z.array(familiadaBoardAnswerSchema).min(MIN_ANSWERS).max(MAX_ANSWERS),
});
export type FamiliadaAnswerKey = z.infer<typeof familiadaAnswerKeySchema>;
