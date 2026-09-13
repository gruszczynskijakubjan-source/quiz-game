import { useEffect, useState } from "react";
import { useGameSessionStore } from "../stores/game-session-store.js";
import { useRealtimeSocket } from "../realtime/realtime-socket-context.js";
import { updateTimerSettings } from "../realtime/realtime-client.js";
import { useTranslation } from "../../i18n/i18n-context.js";

const MS_PER_SECOND = 1000;

/**
 * Lets the moderator toggle and adjust the auto-open-ABCD / auto-close
 * timers live during play (docs/00-assumptions.md §3.5), not just once
 * pre-game in the creator. Values are edited in whole seconds for
 * readability and converted to the millisecond units the contract uses.
 */
export function TimerSettingsPanel(): JSX.Element | null {
  const timerSettings = useGameSessionStore((state) => state.timerSettings);
  const socket = useRealtimeSocket();
  const { t } = useTranslation();

  const [abcdOpensAutomatically, setAbcdOpensAutomatically] = useState(false);
  const [buzzInTimeoutSeconds, setBuzzInTimeoutSeconds] = useState(0);
  const [abcdTimeoutSeconds, setAbcdTimeoutSeconds] = useState(0);
  const [isSaving, setIsSaving] = useState(false);

  useEffect(() => {
    if (timerSettings === null) {
      return;
    }

    setAbcdOpensAutomatically(timerSettings.abcdOpensAutomatically);
    setBuzzInTimeoutSeconds(Math.round(timerSettings.buzzInTimeoutMs / MS_PER_SECOND));
    setAbcdTimeoutSeconds(Math.round(timerSettings.abcdTimeoutMs / MS_PER_SECOND));
  }, [timerSettings]);

  if (timerSettings === null) {
    return null;
  }

  async function handleApply(): Promise<void> {
    if (socket === null) {
      return;
    }

    setIsSaving(true);
    await updateTimerSettings(socket, {
      abcdOpensAutomatically,
      buzzInTimeoutMs: buzzInTimeoutSeconds * MS_PER_SECOND,
      abcdTimeoutMs: abcdTimeoutSeconds * MS_PER_SECOND,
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
            onChange={(event) => setAbcdTimeoutSeconds(Number(event.target.value))}
            style={{ width: "5rem" }}
          />
        </label>
      </div>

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
