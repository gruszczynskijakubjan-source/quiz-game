import { useEffect, useState } from "react";
import type { RevealMode } from "@quiz-game/contracts";
import { useGameSessionStore } from "../stores/game-session-store.js";
import { useRealtimeSocket } from "../realtime/realtime-socket-context.js";
import { updatePictureModeConfig } from "../realtime/realtime-client.js";
import { useTranslation } from "../../i18n/i18n-context.js";
import { PictureRevealFields } from "./PictureRevealFields.js";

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
      style={{
        display: "grid",
        gap: "0.9rem",
        padding: "1rem",
        borderRadius: "12px",
        border: "1px solid color-mix(in srgb, var(--theme-ink-muted) 60%, transparent)",
      }}
    >
      <PictureRevealFields
        revealMode={revealMode}
        onRevealModeChange={setRevealMode}
        durationSeconds={revealDurationSeconds}
        onDurationSecondsChange={setRevealDurationSeconds}
        stepPercent={revealStepPercent}
        onStepPercentChange={setRevealStepPercent}
      />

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
        {t("pictureRevealSettings.apply")}
      </button>
    </div>
  );
}
