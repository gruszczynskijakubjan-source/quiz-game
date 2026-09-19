import { useState } from "react";
import { useGameSessionStore } from "../stores/game-session-store.js";
import { useRealtimeSocket } from "../realtime/realtime-socket-context.js";
import { loadQuiz } from "../realtime/realtime-client.js";
import { importQuizFile } from "../../features/lobby/import-quiz-file.js";
import {
  createThemedDemoQuizzes,
  type ThemedDemoQuiz,
} from "../../features/lobby/themed-demo-quizzes.js";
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
 */
export function LoadQuizControl(): JSX.Element | null {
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
  }

  return (
    <div style={{ display: "grid", gap: "0.35rem" }}>
      <label
        className="text-mono"
        style={{ display: "inline-flex", alignItems: "center", gap: "0.5rem", fontSize: "0.75rem" }}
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
      </div>
      {error !== null && (
        <p role="alert" style={{ fontSize: "0.75rem", color: "#e2504f", margin: 0 }}>
          {error}
        </p>
      )}
    </div>
  );
}
