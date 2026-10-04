import { useEffect, useId, useState } from "react";

const DEFAULT_MIN = 1;
const DEFAULT_MAX = 600;
const DEFAULT_STEP = 5;
const DISABLED_OPACITY = 0.45;

/**
 * A number of seconds, set with − and + or typed in, with the unit shown
 * beside it. A bare number box gave no hint what it measured and tiny
 * native spinner arrows that are near impossible to hit on a phone; the
 * buttons here are thumb-sized and step by a sensible amount, and typing
 * is clamped into range when the field is left rather than mid-keystroke,
 * so clearing it to type a new value does not fight back.
 */
export function DurationStepper({
  label,
  value,
  onChange,
  disabled = false,
  min = DEFAULT_MIN,
  max = DEFAULT_MAX,
  step = DEFAULT_STEP,
  unit = "s",
}: {
  readonly label: string;
  readonly value: number;
  readonly onChange: (value: number) => void;
  readonly disabled?: boolean;
  readonly min?: number;
  readonly max?: number;
  readonly step?: number;
  readonly unit?: string;
}): JSX.Element {
  const inputId = useId();
  const [draft, setDraft] = useState(String(value));

  useEffect(() => {
    setDraft(String(value));
  }, [value]);

  function clamp(next: number): number {
    return Math.min(max, Math.max(min, Math.round(next)));
  }

  function commitDraft(): void {
    const parsed = Number(draft);
    const next = Number.isFinite(parsed) && draft.trim() !== "" ? clamp(parsed) : value;
    setDraft(String(next));

    if (next !== value) {
      onChange(next);
    }
  }

  return (
    <div style={{ display: "grid", gap: "0.35rem", opacity: disabled ? DISABLED_OPACITY : 1 }}>
      <label htmlFor={inputId} style={{ fontSize: "0.75rem", color: "var(--theme-ink-muted)" }}>
        {label}
      </label>
      <div
        style={{
          display: "inline-flex",
          alignItems: "stretch",
          width: "fit-content",
          borderRadius: "10px",
          border: "1px solid color-mix(in srgb, var(--theme-ink-muted) 70%, transparent)",
          overflow: "hidden",
        }}
      >
        <StepButton
          label="−"
          disabled={disabled || value <= min}
          onClick={() => onChange(clamp(value - step))}
        />
        <div style={{ display: "flex", alignItems: "center", gap: "0.2rem", padding: "0 0.5rem" }}>
          <input
            id={inputId}
            inputMode="numeric"
            value={draft}
            disabled={disabled}
            onChange={(event) => setDraft(event.target.value.replace(/[^\d]/g, ""))}
            onBlur={commitDraft}
            onKeyDown={(event) => {
              if (event.key === "Enter") {
                commitDraft();
              }
            }}
            style={{
              width: "3ch",
              border: "none",
              background: "transparent",
              color: "var(--theme-ink)",
              font: "inherit",
              fontWeight: 600,
              textAlign: "right",
              outline: "none",
            }}
          />
          <span style={{ fontSize: "0.8rem", color: "var(--theme-ink-muted)" }}>{unit}</span>
        </div>
        <StepButton
          label="+"
          disabled={disabled || value >= max}
          onClick={() => onChange(clamp(value + step))}
        />
      </div>
    </div>
  );
}

function StepButton({
  label,
  disabled,
  onClick,
}: {
  readonly label: string;
  readonly disabled: boolean;
  readonly onClick: () => void;
}): JSX.Element {
  return (
    <button
      type="button"
      className="ui-focusable"
      onClick={onClick}
      disabled={disabled}
      style={{
        width: "2.4rem",
        border: "none",
        background: "color-mix(in srgb, var(--theme-ink) 6%, transparent)",
        color: disabled ? "var(--theme-ink-muted)" : "var(--theme-ink)",
        font: "inherit",
        fontSize: "1.1rem",
        cursor: disabled ? "not-allowed" : "pointer",
      }}
    >
      {label}
    </button>
  );
}
