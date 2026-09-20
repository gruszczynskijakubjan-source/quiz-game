import { z } from "zod";
import { themeSchema } from "./theme.js";

/**
 * Content schemas backing docs/06-data-model.md's QUIZ/ROUND/QUESTION rows
 * and docs/21-quiz-versioning.md's export/import story. `modeConfig` and
 * `answerKey` stay generic (per-mode shape) here; each game mode defines its
 * own schema for them — see quiz-modes/classic-quiz.ts for the first one.
 */

export const questionSchema = z.object({
  id: z.string().min(1),
  orderIndex: z.number().int().nonnegative(),
  prompt: z.string().min(1),
  mediaUrl: z.string().url().optional(),
  answerKey: z.unknown(),
});
export type Question = z.infer<typeof questionSchema>;

export const roundSchema = z.object({
  id: z.string().min(1),
  gameModeId: z.string().min(1),
  orderIndex: z.number().int().nonnegative(),
  modeConfig: z.unknown(),
  questions: z.array(questionSchema).min(1),
});
export type Round = z.infer<typeof roundSchema>;

export const quizSchema = z.object({
  id: z.string().min(1),
  title: z.string().min(1),
  authorDisplayName: z.string().min(1).optional(),
  rounds: z.array(roundSchema).min(1),
});
export type Quiz = z.infer<typeof quizSchema>;

const QUIZ_EXPORT_SCHEMA_VERSION = 1 as const;

/**
 * The self-contained "quiz file" from docs/00-assumptions.md §3.7 — bundles
 * a quiz with its theme so the pair can be authored, shared, and re-imported
 * as one artifact, independent of any specific backend/database.
 */
export const quizExportFileSchema = z.object({
  schemaVersion: z.literal(QUIZ_EXPORT_SCHEMA_VERSION),
  quiz: quizSchema,
  theme: themeSchema,
  exportedAt: z.string().datetime(),
});
export type QuizExportFile = z.infer<typeof quizExportFileSchema>;

export function createQuizExportFile(
  quiz: Quiz,
  theme: z.infer<typeof themeSchema>,
): QuizExportFile {
  return {
    schemaVersion: QUIZ_EXPORT_SCHEMA_VERSION,
    quiz,
    theme,
    exportedAt: new Date().toISOString(),
  };
}
