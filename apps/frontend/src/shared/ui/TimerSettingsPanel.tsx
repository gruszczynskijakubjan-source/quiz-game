import { useEffect, useState } from "react";
import type { UpdateTimerSettingsScope } from "@quiz-game/contracts";
import { useGameSessionStore } from "../stores/game-session-store.js";
import { useRealtimeSocket } from "../realtime/realtime-socket-context.js";
import { updateTimerSettings } from "../realtime/realtime-client.js";
import { useTranslation } from "../../i18n/i18n-context.js";

const MS_PER_SECOND = 1000;
const DEFAULT_SCOPE: UpdateTimerSettingsScope = "allQuestions";

/**
 * Lets the moderator toggle and adjust the auto-open-ABCD / auto-close
 * timers — before the game starts (docs/00-assumptions.md §3.5) or live,
 * mid-question, in which case the change can be scoped to just the
 * question in progress or to every question from here on. Values are
 * edited in whole seconds for readability and converted to the
 * millisecond units the contract uses.
 */
export function TimerSettingsPanel(): JSX.Element {
  const timerSettings = useGameSessionStore((state) => state.timerSettings);
  const sessionStatus = useGameSessionStore((state) => state.sessionStatus);
  const socket = useRealtimeSocket();
  const { t } = useTranslation();

  const [abcdOpensAutomatically, setAbcdOpensAutomatically] = useState(
    timerSettings.abcdOpensAutomatically,
  );
  const [abcdClosesAutomatically, setAbcdClosesAutomatically] = useState(
    timerSettings.abcdClosesAutomatically,
  );
  const [buzzInTimeoutSeconds, setBuzzInTimeoutSeconds] = useState(
    Math.round(timerSettings.buzzInTimeoutMs / MS_PER_SECOND),
  );
  const [abcdTimeoutSeconds, setAbcdTimeoutSeconds] = useState(
    Math.round(timerSettings.abcdTimeoutMs / MS_PER_SECOND),
  );
  const [scope, setScope] = useState<UpdateTimerSettingsScope>(DEFAULT_SCOPE);
  const [isSaving, setIsSaving] = useState(false);

  const isGameActive = sessionStatus === "active";

  useEffect(() => {
    setAbcdOpensAutomatically(timerSettings.abcdOpensAutomatically);
    setAbcdClosesAutomatically(timerSettings.abcdClosesAutomatically);
    setBuzzInTimeoutSeconds(Math.round(timerSettings.buzzInTimeoutMs / MS_PER_SECOND));
    setAbcdTimeoutSeconds(Math.round(timerSettings.abcdTimeoutMs / MS_PER_SECOND));
  }, [timerSettings]);

  async function handleApply(): Promise<void> {
    if (socket === null) {
      return;
    }

    setIsSaving(true);
    await updateTimerSettings(socket, {
      abcdOpensAutomatically,
      abcdClosesAutomatically,
      buzzInTimeoutMs: buzzInTimeoutSeconds * MS_PER_SECOND,
      abcdTimeoutMs: abcdTimeoutSeconds * MS_PER_SECOND,
      scope: isGameActive ? scope : DEFAULT_SCOPE,
    });
    setIsSaving(false);
  }

  return (
    <div
      className="text-mono"
      style={{
        display: "grid",
        gap: "0.6rem",
        padding: "1rem",
        borderRadius: "8px",
        border: "1px solid var(--theme-ink-muted)",
        fontSize: "0.8rem",
      }}
    >
      <label style={{ display: "flex", alignItems: "center", gap: "0.5rem" }}>
        <input
          type="checkbox"
          checked={abcdOpensAutomatically}
          onChange={(event) => setAbcdOpensAutomatically(event.target.checked)}
        />
        {t("timerSettings.autoOpenAbcd")}
      </label>

      <label style={{ display: "flex", alignItems: "center", gap: "0.5rem" }}>
        <input
          type="checkbox"
          checked={abcdClosesAutomatically}
          onChange={(event) => setAbcdClosesAutomatically(event.target.checked)}
        />
        {t("timerSettings.autoCloseAbcd")}
      </label>

      <div style={{ display: "flex", gap: "1rem", flexWrap: "wrap" }}>
        <label style={{ display: "grid", gap: "0.25rem" }}>
          <span>{t("timerSettings.buzzInTimeout")}</span>
          <input
            type="number"
            min={1}
            value={buzzInTimeoutSeconds}
            disabled={!abcdOpensAutomatically}
            onChange={(event) => setBuzzInTimeoutSeconds(Number(event.target.value))}
            style={{ width: "5rem" }}
          />
        </label>
        <label style={{ display: "grid", gap: "0.25rem" }}>
          <span>{t("timerSettings.abcdTimeout")}</span>
          <input
            type="number"
            min={1}
            value={abcdTimeoutSeconds}
            disabled={!abcdClosesAutomatically}
            onChange={(event) => setAbcdTimeoutSeconds(Number(event.target.value))}
            style={{ width: "5rem" }}
          />
        </label>
      </div>

      {isGameActive && (
        <div role="radiogroup" style={{ display: "flex", gap: "1rem" }}>
          <label style={{ display: "flex", alignItems: "center", gap: "0.35rem" }}>
            <input
              type="radio"
              name="timer-settings-scope"
              checked={scope === "currentQuestion"}
              onChange={() => setScope("currentQuestion")}
            />
            {t("timerSettings.scopeCurrentQuestion")}
          </label>
          <label style={{ display: "flex", alignItems: "center", gap: "0.35rem" }}>
            <input
              type="radio"
              name="timer-settings-scope"
              checked={scope === "allQuestions"}
              onChange={() => setScope("allQuestions")}
            />
            {t("timerSettings.scopeAllQuestions")}
          </label>
        </div>
      )}

      <button
        type="button"
        onClick={() => void handleApply()}
        disabled={isSaving || socket === null}
        style={{
          justifySelf: "start",
          padding: "0.4rem 0.9rem",
          borderRadius: "6px",
          border: "1px solid var(--theme-accent)",
          background: "transparent",
          color: "var(--theme-ink)",
          cursor: "pointer",
        }}
      >
        {t("timerSettings.apply")}
      </button>
    </div>
  );
}
