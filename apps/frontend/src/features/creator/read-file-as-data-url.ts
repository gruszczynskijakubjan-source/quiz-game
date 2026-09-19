/**
 * Reads a local file into a `data:` URI — how the creator embeds an
 * uploaded asset (background music, in ThemeEditorForm.tsx) directly into
 * the theme/quiz object, so exporting it later (export-quiz-file.ts) just
 * serializes that string like any other field. Nothing downstream needs
 * to know the asset didn't start out as a real URL.
 */
export function readFileAsDataUrl(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result as string);
    reader.onerror = () => reject(reader.error ?? new Error("Could not read the selected file."));
    reader.readAsDataURL(file);
  });
}
