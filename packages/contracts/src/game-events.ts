import { z } from "zod";

/**
 * WebSocket event contracts shared between apps/backend and apps/frontend.
 * See docs/c4/03-components-game-engine.md for the domain components that
 * produce/consume these events.
 */

export const buzzerEntrySchema = z.object({
  playerId: z.string().min(1),
  playerDisplayName: z.string().min(1),
  arrivalRank: z.number().int().positive(),
  receivedAtEpochMs: z.number().int().nonnegative(),
});
export type BuzzerEntry = z.infer<typeof buzzerEntrySchema>;

export const buzzerQueueUpdatedEventSchema = z.object({
  type: z.literal("buzzerQueueUpdated"),
  sessionCode: z.string().min(1),
  entries: z.array(buzzerEntrySchema),
});
export type BuzzerQueueUpdatedEvent = z.infer<typeof buzzerQueueUpdatedEventSchema>;

export const questionPhaseSchema = z.enum([
  "presenting",
  "buzzInPhase",
  "moderatorResolution",
  "abcdPhase",
  "closed",
]);
export type QuestionPhase = z.infer<typeof questionPhaseSchema>;

export const questionStateChangedEventSchema = z.object({
  type: z.literal("questionStateChanged"),
  sessionCode: z.string().min(1),
  questionId: z.string().min(1),
  phase: questionPhaseSchema,
});
export type QuestionStateChangedEvent = z.infer<typeof questionStateChangedEventSchema>;

export const teamScoreUpdatedEventSchema = z.object({
  type: z.literal("teamScoreUpdated"),
  sessionCode: z.string().min(1),
  teamId: z.string().min(1),
  systemPoints: z.number().int(),
  manualPoints: z.number().int(),
});
export type TeamScoreUpdatedEvent = z.infer<typeof teamScoreUpdatedEventSchema>;

export const gameEventSchema = z.discriminatedUnion("type", [
  buzzerQueueUpdatedEventSchema,
  questionStateChangedEventSchema,
  teamScoreUpdatedEventSchema,
]);
export type GameEvent = z.infer<typeof gameEventSchema>;
