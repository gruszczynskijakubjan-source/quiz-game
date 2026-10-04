import { useEffect, useState } from "react";
import type { UpdateTimerSettingsScope } from "@quiz-game/contracts";
import { useGameSessionStore } from "../stores/game-session-store.js";
import { useRealtimeSocket } from "../realtime/realtime-socket-context.js";
import { updateTimerSettings } from "../realtime/realtime-client.js";
import { useTranslation } from "../../i18n/i18n-context.js";
import { ToggleSwitch } from "./ToggleSwitch.js";
import { DurationStepper } from "./DurationStepper.js";
import { SegmentedControl } from "./SegmentedControl.js";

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
      style={{
        display: "grid",
        gap: "0.9rem",
        padding: "1rem",
        borderRadius: "12px",
        border: "1px solid color-mix(in srgb, var(--theme-ink-muted) 60%, transparent)",
      }}
    >
      <ToggleSwitch
        checked={abcdOpensAutomatically}
        onChange={setAbcdOpensAutomatically}
        label={t("timerSettings.autoOpenAbcd")}
        hint={t("timerSettings.autoOpenAbcdHint")}
      />
      <ToggleSwitch
        checked={abcdClosesAutomatically}
        onChange={setAbcdClosesAutomatically}
        label={t("timerSettings.autoCloseAbcd")}
        hint={t("timerSettings.autoCloseAbcdHint")}
      />

      <div style={{ display: "flex", gap: "1.5rem", flexWrap: "wrap" }}>
        <DurationStepper
          label={t("timerSettings.buzzInTimeout")}
          value={buzzInTimeoutSeconds}
          onChange={setBuzzInTimeoutSeconds}
          disabled={!abcdOpensAutomatically}
        />
        <DurationStepper
          label={t("timerSettings.abcdTimeout")}
          value={abcdTimeoutSeconds}
          onChange={setAbcdTimeoutSeconds}
          disabled={!abcdClosesAutomatically}
        />
      </div>

      {isGameActive && (
        <SegmentedControl
          label={t("timerSettings.scopeLabel")}
          value={scope}
          onChange={setScope}
          options={[
            { value: "currentQuestion", label: t("timerSettings.scopeCurrentQuestion") },
            { value: "allQuestions", label: t("timerSettings.scopeAllQuestions") },
          ]}
        />
      )}

      <button
        type="button"
        onClick={() => void handleApply()}
        disabled={isSaving || socket === null}
        style={{
          justifySelf: "start",
          padding: "0.55rem 1.1rem",
          borderRadius: "10px",
          border: "1px solid var(--theme-accent)",
          background: "transparent",
          color: "var(--theme-accent)",
          font: "inherit",
          fontSize: "0.85rem",
          fontWeight: 600,
          cursor: "pointer",
        }}
      >
        {t("timerSettings.apply")}
      </button>
    </div>
  );
}
