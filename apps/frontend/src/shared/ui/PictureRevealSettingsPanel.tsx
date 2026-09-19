import { useEffect, useState } from "react";
import type { RevealMode } from "@quiz-game/contracts";
import { useGameSessionStore } from "../stores/game-session-store.js";
import { useRealtimeSocket } from "../realtime/realtime-socket-context.js";
import { updatePictureModeConfig } from "../realtime/realtime-client.js";
import { useTranslation } from "../../i18n/i18n-context.js";

const MS_PER_SECOND = 1000;

/**
 * Lets the moderator switch a guess-the-picture round between an automatic
 * timer reveal and a moderator-stepped one, live, mid-round — the
 * picture-round sibling of TimerSettingsPanel.tsx. Applying the change
 * restarts the reveal immediately (server-side, via
 * PictureRevealOrchestratorService.updateModeConfig), so a moderator who
 * wants to stop an unwanted auto-reveal isn't stuck waiting for it to
 * finish on its own.
 */
export function PictureRevealSettingsPanel(): JSX.Element | null {
  const pictureQuestion = useGameSessionStore((state) => state.pictureQuestion);
  const socket = useRealtimeSocket();
  const { t } = useTranslation();

  const [revealMode, setRevealMode] = useState<RevealMode>(pictureQuestion?.revealMode ?? "timer");
  const [revealDurationSeconds, setRevealDurationSeconds] = useState(
    Math.round((pictureQuestion?.revealDurationMs ?? 0) / MS_PER_SECOND),
  );
  const [revealStepPercent, setRevealStepPercent] = useState(
    pictureQuestion?.revealStepPercent ?? 0,
  );
  const [isSaving, setIsSaving] = useState(false);

  useEffect(() => {
    if (pictureQuestion === null) {
      return;
    }

    setRevealMode(pictureQuestion.revealMode);
    setRevealDurationSeconds(Math.round(pictureQuestion.revealDurationMs / MS_PER_SECOND));
    setRevealStepPercent(pictureQuestion.revealStepPercent);
  }, [pictureQuestion]);

  if (pictureQuestion === null) {
    return null;
  }

  async function handleApply(): Promise<void> {
    if (socket === null) {
      return;
    }

    setIsSaving(true);
    await updatePictureModeConfig(socket, {
      revealMode,
      revealDurationMs: revealDurationSeconds * MS_PER_SECOND,
      revealStepPercent,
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
      <div role="radiogroup" style={{ display: "flex", gap: "1rem", flexWrap: "wrap" }}>
        <label style={{ display: "flex", alignItems: "center", gap: "0.35rem" }}>
          <input
            type="radio"
            name="picture-reveal-mode"
            checked={revealMode === "timer"}
            onChange={() => setRevealMode("timer")}
          />
          {t("pictureRevealSettings.modeTimer")}
        </label>
        <label style={{ display: "flex", alignItems: "center", gap: "0.35rem" }}>
          <input
            type="radio"
            name="picture-reveal-mode"
            checked={revealMode === "moderator"}
            onChange={() => setRevealMode("moderator")}
          />
          {t("pictureRevealSettings.modeModerator")}
        </label>
      </div>

      <div style={{ display: "flex", gap: "1rem", flexWrap: "wrap" }}>
        <label style={{ display: "grid", gap: "0.25rem" }}>
          <span>{t("pictureRevealSettings.duration")}</span>
          <input
            type="number"
            min={1}
            value={revealDurationSeconds}
            disabled={revealMode !== "timer"}
            onChange={(event) => setRevealDurationSeconds(Number(event.target.value))}
            style={{ width: "5rem" }}
          />
        </label>
        <label style={{ display: "grid", gap: "0.25rem" }}>
          <span>{t("pictureRevealSettings.step")}</span>
          <input
            type="number"
            min={1}
            max={100}
            value={revealStepPercent}
            disabled={revealMode !== "moderator"}
            onChange={(event) => setRevealStepPercent(Number(event.target.value))}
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
        {t("pictureRevealSettings.apply")}
      </button>
    </div>
  );
}
