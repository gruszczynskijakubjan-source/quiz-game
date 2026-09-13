import type { CSSProperties } from "react";
import type { ClassicQuizModeConfig } from "@quiz-game/contracts";
import { useTranslation } from "../../i18n/i18n-context.js";

const MILLISECONDS_PER_SECOND = 1000;

/**
 * Authors a Classic Quiz round's timing rules (docs/00-assumptions.md §3.5):
 * how long to wait for a buzz-in before auto-opening ABCD, how long ABCD
 * itself stays open, and whether the auto-open happens at all versus only
 * on the moderator's own call. Seconds in the UI, milliseconds in the
 * stored config — the schema's unit, not the author's.
 */
export function RoundSettingsEditor({
  modeConfig,
  onChange,
}: {
  readonly modeConfig: ClassicQuizModeConfig;
  readonly onChange: (next: ClassicQuizModeConfig) => void;
}): JSX.Element {
  const { t } = useTranslation();

  function updateSeconds(key: "buzzInTimeoutMs" | "abcdTimeoutMs", seconds: number): void {
    if (Number.isNaN(seconds) || seconds <= 0) {
      return;
    }
    onChange({ ...modeConfig, [key]: Math.round(seconds * MILLISECONDS_PER_SECOND) });
  }

  return (
    <fieldset style={fieldsetStyle}>
      <legend className="text-mono" style={{ fontSize: "0.75rem" }}>
        {t("roundSettings.legend")}
      </legend>
      <label style={{ display: "flex", alignItems: "center", gap: "0.5rem", fontSize: "0.85rem" }}>
        <input
          type="checkbox"
          checked={modeConfig.abcdOpensAutomatically}
          onChange={(event) =>
            onChange({ ...modeConfig, abcdOpensAutomatically: event.target.checked })
          }
        />
        {t("roundSettings.autoOpenAbcd")}
      </label>

      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "0.75rem" }}>
        <label style={{ display: "grid", gap: "0.35rem" }}>
          <span style={{ fontSize: "0.8rem" }}>{t("roundSettings.buzzInTimeout")}</span>
          <input
            type="number"
            min={1}
            disabled={!modeConfig.abcdOpensAutomatically}
            value={modeConfig.buzzInTimeoutMs / MILLISECONDS_PER_SECOND}
            onChange={(event) => updateSeconds("buzzInTimeoutMs", event.target.valueAsNumber)}
            style={inputStyle}
          />
        </label>
        <label style={{ display: "grid", gap: "0.35rem" }}>
          <span style={{ fontSize: "0.8rem" }}>{t("roundSettings.abcdDuration")}</span>
          <input
            type="number"
            min={1}
            value={modeConfig.abcdTimeoutMs / MILLISECONDS_PER_SECOND}
            onChange={(event) => updateSeconds("abcdTimeoutMs", event.target.valueAsNumber)}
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
