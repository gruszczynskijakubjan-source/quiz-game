import { useState } from "react";
import { useGameSessionStore } from "../stores/game-session-store.js";
import { useRealtimeSocket } from "../realtime/realtime-socket-context.js";
import { loadQuiz } from "../realtime/realtime-client.js";
import { importQuizFile } from "../../features/lobby/import-quiz-file.js";
import { QuizLibraryList } from "../../features/quiz-library/QuizLibraryList.js";
import type { LibraryEntry } from "../../features/quiz-library/quiz-library.js";
import { useTranslation } from "../../i18n/i18n-context.js";

/**
 * Lets the moderator swap the session to an entirely different quiz —
 * not just a different round of the one already loaded (RoundSwitcher.tsx),
 * but a different game altogether, potentially a different mode — without
 * losing the roster or scores earned so far (moderator.loadQuiz preserves
 * both the same way moderator.switchRound does). Always available to the
 * moderator, unlike RoundSwitcher, which only appears once a multi-round
 * quiz is already active.
 *
 * Lives in LoadQuizDialog, opened from the moderator's top bar, rather
 * than inside each mode's host view: it is a session-level action, and
 * in the game panel it pushed the controls the moderator actually needs
 * mid-question further down the screen.
 */
export function LoadQuizControl({
  onLoaded,
}: {
  /** Called once a quiz has actually been swapped in — the dialog uses it to close itself. */
  readonly onLoaded?: () => void;
} = {}): JSX.Element | null {
  const setCustomQuiz = useGameSessionStore((state) => state.setCustomQuiz);
  const socket = useRealtimeSocket();
  const { t } = useTranslation();
  const [error, setError] = useState<string | null>(null);

  if (socket === null) {
    return null;
  }

  async function handleFileSelected(file: File): Promise<void> {
    const result = await importQuizFile(file);

    if (result.outcome === "invalid") {
      setError(result.message);
      return;
    }

    if (socket === null) {
      return;
    }

    setError(null);
    const loadResult = await loadQuiz(socket, { quiz: result.quiz, theme: result.theme });

    if (!loadResult.ok) {
      setError(loadResult.message);
      return;
    }

    setCustomQuiz(result.quiz);
    onLoaded?.();
  }

  /**
   * A library quiz carries its own theme, except Familiada, which brings
   * its own set. Loading that one without a theme leaves the session's
   * current theme in place, so switching away from Familiada afterwards
   * lands back on what the moderator had chosen.
   */
  async function handleLibrarySelected(entry: LibraryEntry): Promise<void> {
    if (socket === null) {
      return;
    }

    setError(null);
    const quiz = entry.createQuiz();
    const loadResult = await loadQuiz(socket, {
      quiz,
      ...(entry.theme !== null ? { theme: entry.theme } : {}),
    });

    if (!loadResult.ok) {
      setError(loadResult.message);
      return;
    }

    setCustomQuiz(quiz);
    onLoaded?.();
  }

  return (
    <div style={{ display: "grid", gap: "0.9rem" }}>
      <label
        className="text-mono"
        style={{
          display: "flex",
          flexWrap: "wrap",
          alignItems: "center",
          gap: "0.5rem",
          fontSize: "0.75rem",
        }}
      >
        {t("loadQuizControl.label")}
        <input
          type="file"
          accept="application/json,.json"
          onChange={(event) => {
            const file = event.target.files?.[0];

            if (file !== undefined) {
              void handleFileSelected(file);
            }

            event.target.value = "";
          }}
        />
      </label>
      <QuizLibraryList onSelect={(entry) => void handleLibrarySelected(entry)} />
      {error !== null && (
        <p role="alert" style={{ fontSize: "0.75rem", color: "#e2504f", margin: 0 }}>
          {error}
        </p>
      )}
    </div>
  );
}
