import { z } from "zod";
import { questionPhaseSchema } from "./game-events.js";
import { classicQuizModeConfigSchema } from "./game-modes/classic-quiz.js";

/**
 * Client -> server payloads for the moderator/player actions during an
 * active question, per docs/08-api-surface.md §2. Split from lobby.ts since
 * these only make sense once a session has left the lobby.
 */

export const resolveBuzzPayloadSchema = z.object({
  playerId: z.string().min(1),
  outcome: z.enum(["correct", "incorrect"]),
});
export type ResolveBuzzPayload = z.infer<typeof resolveBuzzPayloadSchema>;

export const overrideScorePayloadSchema = z.object({
  playerId: z.string().min(1),
  deltaPoints: z.number().int(),
});
export type OverrideScorePayload = z.infer<typeof overrideScorePayloadSchema>;

export const advancePhasePayloadSchema = z.object({
  targetPhase: questionPhaseSchema,
});
export type AdvancePhasePayload = z.infer<typeof advancePhasePayloadSchema>;

export const answerAbcdPayloadSchema = z.object({
  selectedOptionIndex: z.number().int().nonnegative(),
});
export type AnswerAbcdPayload = z.infer<typeof answerAbcdPayloadSchema>;

/**
 * Lets the moderator change the round's timer behavior mid-session
 * (docs/00-assumptions.md §3.5) — turn auto-advance on/off, or change how
 * long either timeout runs. `.partial()` since a moderator adjusting one
 * value (say, just disabling auto-advance) shouldn't be forced to resend
 * the others.
 */
export const updateTimerSettingsPayloadSchema = classicQuizModeConfigSchema.partial();
export type UpdateTimerSettingsPayload = z.infer<typeof updateTimerSettingsPayloadSchema>;
