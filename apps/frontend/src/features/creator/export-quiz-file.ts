import {
  createQuizExportFile,
  quizExportFileSchema,
  type Quiz,
  type Theme,
} from "@quiz-game/contracts";

const EXPORTED_JSON_INDENT_SPACES = 2;

/**
 * Builds and downloads the self-contained "quiz file" from
 * docs/21-quiz-versioning.md — validated against the same Zod schema that
 * would later validate an imported file, so an invalid export is caught
 * here rather than surfacing as a confusing import error somewhere else.
 */
export type ExportQuizFileResult =
  | { readonly outcome: "downloaded" }
  | { readonly outcome: "invalid"; readonly issues: ReadonlyArray<string> };

export function exportQuizFile(quiz: Quiz, theme: Theme): ExportQuizFileResult {
  const exportFile = createQuizExportFile(quiz, theme);
  const validation = quizExportFileSchema.safeParse(exportFile);

  if (!validation.success) {
    return {
      outcome: "invalid",
      issues: validation.error.issues.map((issue) => `${issue.path.join(".")}: ${issue.message}`),
    };
  }

  const fileContents = JSON.stringify(validation.data, null, EXPORTED_JSON_INDENT_SPACES);
  const blob = new Blob([fileContents], { type: "application/json" });
  const url = URL.createObjectURL(blob);

  const link = document.createElement("a");
  link.href = url;
  link.download = `${slugify(quiz.title)}.quizgame.json`;
  link.click();

  URL.revokeObjectURL(url);

  return { outcome: "downloaded" };
}

function slugify(title: string): string {
  return (
    title
      .trim()
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-+|-+$/g, "") || "quiz"
  );
}
