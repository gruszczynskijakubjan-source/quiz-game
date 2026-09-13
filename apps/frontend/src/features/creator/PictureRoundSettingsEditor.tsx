import type { CSSProperties } from "react";
import type { GuessThePictureModeConfig, RevealMode, RevealStyle } from "@quiz-game/contracts";
import { useTranslation } from "../../i18n/i18n-context.js";

const MILLISECONDS_PER_SECOND = 1000;

/**
 * Authors a "guess-the-picture" round's reveal rules
 * (docs/04-game-modes-catalog.md): whether the image reveals on its own
 * over a fixed duration, or only when the moderator clicks through it —
 * the sibling of RoundSettingsEditor.tsx for classic-quiz's timing rules.
 */
export function PictureRoundSettingsEditor({
  modeConfig,
  onChange,
}: {
  readonly modeConfig: GuessThePictureModeConfig;
  readonly onChange: (next: GuessThePictureModeConfig) => void;
}): JSX.Element {
  const { t } = useTranslation();

  function updateRevealMode(revealMode: RevealMode): void {
    onChange({ ...modeConfig, revealMode });
  }

  function updateRevealStyle(revealStyle: RevealStyle): void {
    onChange({ ...modeConfig, revealStyle });
  }

  function updateDurationSeconds(seconds: number): void {
    if (Number.isNaN(seconds) || seconds <= 0) {
      return;
    }
    onChange({ ...modeConfig, revealDurationMs: Math.round(seconds * MILLISECONDS_PER_SECOND) });
  }

  function updateStepPercent(percent: number): void {
    if (Number.isNaN(percent) || percent <= 0) {
      return;
    }
    onChange({ ...modeConfig, revealStepPercent: Math.round(percent) });
  }

  return (
    <fieldset style={fieldsetStyle}>
      <legend className="text-mono" style={{ fontSize: "0.75rem" }}>
        {t("pictureRoundSettings.legend")}
      </legend>

      <div style={{ display: "grid", gap: "0.35rem" }}>
        <span style={{ fontSize: "0.8rem" }}>{t("pictureRoundSettings.revealMode")}</span>
        <div style={{ display: "flex", gap: "1rem" }}>
          <label style={{ display: "flex", alignItems: "center", gap: "0.35rem" }}>
            <input
              type="radio"
              name="reveal-mode"
              checked={modeConfig.revealMode === "timer"}
              onChange={() => updateRevealMode("timer")}
            />
            {t("pictureRoundSettings.revealModeTimer")}
          </label>
          <label style={{ display: "flex", alignItems: "center", gap: "0.35rem" }}>
            <input
              type="radio"
              name="reveal-mode"
              checked={modeConfig.revealMode === "moderator"}
              onChange={() => updateRevealMode("moderator")}
            />
            {t("pictureRoundSettings.revealModeModerator")}
          </label>
        </div>
      </div>

      <div style={{ display: "grid", gap: "0.35rem" }}>
        <span style={{ fontSize: "0.8rem" }}>{t("pictureRoundSettings.revealStyle")}</span>
        <div style={{ display: "flex", gap: "1rem" }}>
          <label style={{ display: "flex", alignItems: "center", gap: "0.35rem" }}>
            <input
              type="radio"
              name="reveal-style"
              checked={modeConfig.revealStyle === "blur"}
              onChange={() => updateRevealStyle("blur")}
            />
            {t("pictureRoundSettings.revealStyleBlur")}
          </label>
          <label style={{ display: "flex", alignItems: "center", gap: "0.35rem" }}>
            <input
              type="radio"
              name="reveal-style"
              checked={modeConfig.revealStyle === "mosaic"}
              onChange={() => updateRevealStyle("mosaic")}
            />
            {t("pictureRoundSettings.revealStyleMosaic")}
          </label>
        </div>
      </div>

      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "0.75rem" }}>
        <label style={{ display: "grid", gap: "0.35rem" }}>
          <span style={{ fontSize: "0.8rem" }}>{t("pictureRoundSettings.revealDuration")}</span>
          <input
            type="number"
            min={1}
            disabled={modeConfig.revealMode !== "timer"}
            value={modeConfig.revealDurationMs / MILLISECONDS_PER_SECOND}
            onChange={(event) => updateDurationSeconds(event.target.valueAsNumber)}
            style={inputStyle}
          />
        </label>
        <label style={{ display: "grid", gap: "0.35rem" }}>
          <span style={{ fontSize: "0.8rem" }}>{t("pictureRoundSettings.revealStep")}</span>
          <input
            type="number"
            min={1}
            max={100}
            disabled={modeConfig.revealMode !== "moderator"}
            value={modeConfig.revealStepPercent}
            onChange={(event) => updateStepPercent(event.target.valueAsNumber)}
            style={inputStyle}
          />
        </label>
      </div>
    </fieldset>
  );
}

const inputStyle: CSSProperties = {
  padding: "0.55rem 0.7rem",
  borderRadius: "8px",
  border: "1px solid var(--theme-ink-muted)",
  background: "transparent",
  color: "var(--theme-ink)",
};

const fieldsetStyle: CSSProperties = {
  border: "1px solid var(--theme-ink-muted)",
  borderRadius: "12px",
  padding: "1rem",
  display: "grid",
  gap: "0.75rem",
};
