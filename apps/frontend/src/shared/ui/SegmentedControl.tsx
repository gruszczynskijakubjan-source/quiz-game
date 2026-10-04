import { motion } from "framer-motion";
import { useId } from "react";

const SELECTED_FONT_WEIGHT = 600;
const RESTING_FONT_WEIGHT = 400;

/**
 * One choice out of a few, shown as a row of segments with the chosen one
 * filled — the modern stand-in for a group of radio buttons, which read
 * as a form from another era and are small targets on a phone. Built on
 * real radio semantics (role="radiogroup" / role="radio"), so screen
 * readers announce it as a choice of options.
 */
export function SegmentedControl<TValue extends string>({
  label,
  value,
  options,
  onChange,
}: {
  readonly label: string;
  readonly value: TValue;
  readonly options: ReadonlyArray<{ readonly value: TValue; readonly label: string }>;
  readonly onChange: (value: TValue) => void;
}): JSX.Element {
  const groupId = useId();

  return (
    <div style={{ display: "grid", gap: "0.35rem" }}>
      <span id={groupId} style={{ fontSize: "0.75rem", color: "var(--theme-ink-muted)" }}>
        {label}
      </span>
      <div
        role="radiogroup"
        aria-labelledby={groupId}
        style={{
          display: "flex",
          padding: "3px",
          gap: "3px",
          borderRadius: "10px",
          background: "color-mix(in srgb, var(--theme-ink) 6%, transparent)",
          border: "1px solid color-mix(in srgb, var(--theme-ink-muted) 50%, transparent)",
        }}
      >
        {options.map((option) => {
          const isSelected = option.value === value;

          return (
            <button
              key={option.value}
              type="button"
              role="radio"
              aria-checked={isSelected}
              className="ui-focusable"
              onClick={() => onChange(option.value)}
              style={{
                position: "relative",
                flex: 1,
                padding: "0.5rem 0.7rem",
                border: "none",
                borderRadius: "8px",
                background: "transparent",
                color: isSelected ? "var(--theme-accent-ink)" : "var(--theme-ink)",
                font: "inherit",
                fontSize: "0.82rem",
                fontWeight: isSelected ? SELECTED_FONT_WEIGHT : RESTING_FONT_WEIGHT,
                cursor: "pointer",
                transition: "color 150ms ease",
              }}
            >
              {isSelected && (
                <motion.span
                  layoutId={`${groupId}-thumb`}
                  transition={{ type: "spring", stiffness: 500, damping: 36 }}
                  style={{
                    position: "absolute",
                    inset: 0,
                    borderRadius: "8px",
                    background: "var(--theme-accent)",
                  }}
                />
              )}
              <span style={{ position: "relative" }}>{option.label}</span>
            </button>
          );
        })}
      </div>
    </div>
  );
}
