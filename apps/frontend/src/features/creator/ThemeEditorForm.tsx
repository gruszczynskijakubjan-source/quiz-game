import type { CSSProperties } from "react";
import { BUILT_IN_THEMES, findBuiltInTheme, type Theme } from "@quiz-game/contracts";
import { listAnimationPresets } from "../../theme/animation-presets.js";
import { useTranslation } from "../../i18n/i18n-context.js";
import type { TranslationKey } from "../../i18n/translations.js";

/**
 * The simplified, no-code theme authoring surface required by
 * docs/00-assumptions.md §3.6 and designed in
 * docs/03-libraries-and-tooling.md §6: every field maps 1:1 to a Theme
 * token via a plain form control — a color picker or a font dropdown, never
 * a free-text config box the author would have to hand-edit.
 */

const FONT_OPTIONS = [
  "'Space Mono', monospace",
  "'Manrope', sans-serif",
  "'Inter', sans-serif",
  "'Cinzel', serif",
  "'Spectral', serif",
  "'Rajdhani', sans-serif",
  "'Playfair Display', serif",
] as const;

const COLOR_FIELDS: ReadonlyArray<{ key: keyof Theme["colors"]; labelKey: TranslationKey }> = [
  { key: "background", labelKey: "themeEditor.colorBackground" },
  { key: "surface", labelKey: "themeEditor.colorSurface" },
  { key: "ink", labelKey: "themeEditor.colorInk" },
  { key: "inkMuted", labelKey: "themeEditor.colorInkMuted" },
  { key: "accent", labelKey: "themeEditor.colorAccent" },
  { key: "accentInk", labelKey: "themeEditor.colorAccentInk" },
];

const FONT_FIELDS: ReadonlyArray<{ key: keyof Theme["fonts"]; labelKey: TranslationKey }> = [
  { key: "display", labelKey: "themeEditor.fontDisplay" },
  { key: "body", labelKey: "themeEditor.fontBody" },
  { key: "mono", labelKey: "themeEditor.fontMono" },
];

export function ThemeEditorForm({
  theme,
  onChange,
}: {
  readonly theme: Theme;
  readonly onChange: (nextTheme: Theme) => void;
}): JSX.Element {
  const { t } = useTranslation();

  function updateDisplayName(displayName: string): void {
    onChange({ ...theme, displayName });
  }

  function updateColor(key: keyof Theme["colors"], value: string): void {
    onChange({ ...theme, colors: { ...theme.colors, [key]: value } });
  }

  function updateFont(key: keyof Theme["fonts"], value: string): void {
    onChange({ ...theme, fonts: { ...theme.fonts, [key]: value } });
  }

  function updateBuzzInAnimation(buzzInAnimationId: string): void {
    onChange({ ...theme, buzzInAnimationId });
  }

  function applyPreset(themeId: string): void {
    const preset = findBuiltInTheme(themeId);

    if (preset !== undefined) {
      onChange(preset);
    }
  }

  return (
    <div style={{ display: "grid", gap: "1.25rem" }}>
      <label style={{ display: "grid", gap: "0.35rem" }}>
        <span className="text-mono" style={{ fontSize: "0.75rem" }}>
          {t("themeEditor.startFromPreset")}
        </span>
        <select
          value={findBuiltInTheme(theme.id) !== undefined ? theme.id : ""}
          onChange={(event) => applyPreset(event.target.value)}
          style={inputStyle}
        >
          <option value="" disabled>
            {t("themeEditor.choosePreset")}
          </option>
          {BUILT_IN_THEMES.map((preset) => (
            <option key={preset.id} value={preset.id}>
              {preset.displayName}
            </option>
          ))}
        </select>
      </label>

      <label style={{ display: "grid", gap: "0.35rem" }}>
        <span className="text-mono" style={{ fontSize: "0.75rem" }}>
          {t("themeEditor.themeName")}
        </span>
        <input
          value={theme.displayName}
          onChange={(event) => updateDisplayName(event.target.value)}
          style={inputStyle}
        />
      </label>

      <fieldset style={fieldsetStyle}>
        <legend className="text-mono" style={{ fontSize: "0.75rem" }}>
          {t("themeEditor.colors")}
        </legend>
        <div
          style={{
            display: "grid",
            gridTemplateColumns: "repeat(auto-fit, minmax(9rem, 1fr))",
            gap: "0.75rem",
          }}
        >
          {COLOR_FIELDS.map((field) => (
            <label key={field.key} style={{ display: "grid", gap: "0.35rem" }}>
              <span style={{ fontSize: "0.8rem" }}>{t(field.labelKey)}</span>
              <input
                type="color"
                value={theme.colors[field.key]}
                onChange={(event) => updateColor(field.key, event.target.value)}
                style={{
                  width: "100%",
                  height: "2.2rem",
                  border: "none",
                  background: "transparent",
                }}
              />
            </label>
          ))}
        </div>
      </fieldset>

      <fieldset style={fieldsetStyle}>
        <legend className="text-mono" style={{ fontSize: "0.75rem" }}>
          {t("themeEditor.fonts")}
        </legend>
        <div style={{ display: "grid", gap: "0.75rem" }}>
          {FONT_FIELDS.map((field) => (
            <label key={field.key} style={{ display: "grid", gap: "0.35rem" }}>
              <span style={{ fontSize: "0.8rem" }}>{t(field.labelKey)}</span>
              <select
                value={theme.fonts[field.key]}
                onChange={(event) => updateFont(field.key, event.target.value)}
                style={inputStyle}
              >
                {FONT_OPTIONS.map((font) => (
                  <option key={font} value={font} style={{ fontFamily: font }}>
                    {font.split(",")[0]?.replace(/'/g, "")}
                  </option>
                ))}
              </select>
            </label>
          ))}
        </div>
      </fieldset>

      <fieldset style={fieldsetStyle}>
        <legend className="text-mono" style={{ fontSize: "0.75rem" }}>
          {t("themeEditor.buzzInAnimation")}
        </legend>
        <select
          value={theme.buzzInAnimationId}
          onChange={(event) => updateBuzzInAnimation(event.target.value)}
          style={inputStyle}
        >
          {listAnimationPresets().map((preset) => (
            <option key={preset.id} value={preset.id}>
              {preset.displayName}
            </option>
          ))}
        </select>
      </fieldset>
    </div>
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
};
