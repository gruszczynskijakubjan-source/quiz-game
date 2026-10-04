import { useState } from "react";
import { useGameSessionStore } from "../stores/game-session-store.js";
import { useRealtimeSocket } from "../realtime/realtime-socket-context.js";
import { loadQuiz } from "../realtime/realtime-client.js";
import { importQuizFile } from "../../features/lobby/import-quiz-file.js";
import {
  createThemedDemoQuizzes,
  type ThemedDemoQuiz,
} from "../../features/lobby/themed-demo-quizzes.js";
import { createDemoFamiliadaQuiz } from "../../features/lobby/demo-familiada-quiz.js";
import { useTranslation } from "../../i18n/i18n-context.js";
import { DemoQuizButton } from "./DemoQuizButton.js";

const THEMED_DEMO_QUIZZES = createThemedDemoQuizzes();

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

  async function handleThemedDemoSelected(entry: ThemedDemoQuiz): Promise<void> {
    if (socket === null) {
      return;
    }

    setError(null);
    const loadResult = await loadQuiz(socket, { quiz: entry.quiz, theme: entry.theme });

    if (!loadResult.ok) {
      setError(loadResult.message);
      return;
    }

    setCustomQuiz(entry.quiz);
    onLoaded?.();
  }

  /**
   * Familiada needs its own button rather than a row in the themed list:
   * it renders its own set instead of the active theme, so it has no
   * theme to be listed under, and dropping it from that list left no way
   * to reach the show once a session was already running.
   *
   * The load carries no theme, which leaves the session's current one in
   * place. Nothing of it shows while familiada is up, but switching away
   * afterwards then lands back on the theme the moderator chose rather
   * than on whatever familiada happened to bring with it.
   */
  async function handleFamiliadaDemoSelected(): Promise<void> {
    if (socket === null) {
      return;
    }

    setError(null);
    const quiz = createDemoFamiliadaQuiz();
    const loadResult = await loadQuiz(socket, { quiz });

    if (!loadResult.ok) {
      setError(loadResult.message);
      return;
    }

    setCustomQuiz(quiz);
    onLoaded?.();
  }

  return (
    <div style={{ display: "grid", gap: "0.35rem" }}>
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
      <div style={{ display: "flex", gap: "0.4rem", flexWrap: "wrap" }}>
        {THEMED_DEMO_QUIZZES.map((entry) => (
          <DemoQuizButton
            key={entry.theme.id}
            label={t("createJoin.tryThemedDemo", { theme: entry.theme.displayName })}
            onClick={() => void handleThemedDemoSelected(entry)}
          />
        ))}
        <DemoQuizButton
          label={t("createJoin.tryFamiliadaDemo")}
          onClick={() => void handleFamiliadaDemoSelected()}
        />
      </div>
      {error !== null && (
        <p role="alert" style={{ fontSize: "0.75rem", color: "#e2504f", margin: 0 }}>
          {error}
        </p>
      )}
    </div>
  );
}
