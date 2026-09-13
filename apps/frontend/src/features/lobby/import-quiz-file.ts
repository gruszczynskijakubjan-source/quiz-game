import { quizExportFileSchema, type Quiz, type Theme } from "@quiz-game/contracts";

/**
 * Reads and validates a `.quizgame.json` file (docs/00-assumptions.md §3.7)
 * on the client so a moderator can start a session from a quiz previously
 * exported by the creator — mirrors export-quiz-file.ts's use of the same
 * schema for the inverse direction.
 */
export type ImportQuizFileResult =
  | { readonly outcome: "loaded"; readonly quiz: Quiz; readonly theme: Theme }
  | { readonly outcome: "invalid"; readonly message: string };

export async function importQuizFile(file: File): Promise<ImportQuizFileResult> {
  let rawText: string;

  try {
    rawText = await file.text();
  } catch {
    return { outcome: "invalid", message: "Could not read the selected file." };
  }

  let parsedJson: unknown;

  try {
    parsedJson = JSON.parse(rawText);
  } catch {
    return { outcome: "invalid", message: "That file is not valid JSON." };
  }

  const validation = quizExportFileSchema.safeParse(parsedJson);

  if (!validation.success) {
    return {
      outcome: "invalid",
      message: "That file is not a valid QuizGame quiz export.",
    };
  }

  return { outcome: "loaded", quiz: validation.data.quiz, theme: validation.data.theme };
}
