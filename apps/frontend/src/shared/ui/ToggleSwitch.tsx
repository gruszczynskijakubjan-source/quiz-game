import { motion } from "framer-motion";
import { useId } from "react";

const KNOB_TRAVEL_PX = 20;
const KNOB_SPRING = { type: "spring", stiffness: 520, damping: 32 } as const;

/**
 * An on/off switch for a single yes-or-no option, in the theme's colours.
 *
 * A native checkbox only takes the browser's own styling, which reads as a
 * form from another app sitting in the middle of a themed screen. This is
 * a real `role="switch"` button rather than a restyled checkbox, so it
 * keeps keyboard and screen-reader behaviour, and the whole row — title
 * and hint included — is the hit target, which matters on a phone.
 */
export function ToggleSwitch({
  checked,
  onChange,
  label,
  hint,
}: {
  readonly checked: boolean;
  readonly onChange: (checked: boolean) => void;
  readonly label: string;
  readonly hint?: string;
}): JSX.Element {
  const hintId = useId();

  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      aria-describedby={hint === undefined ? undefined : hintId}
      onClick={() => onChange(!checked)}
      style={{
        display: "flex",
        alignItems: "center",
        justifyContent: "space-between",
        gap: "1rem",
        width: "100%",
        padding: "0.75rem 0.9rem",
        borderRadius: "12px",
        border: `1px solid ${checked ? "var(--theme-accent)" : "var(--theme-ink-muted)"}`,
        background: checked
          ? "color-mix(in srgb, var(--theme-accent) 10%, transparent)"
          : "transparent",
        color: "var(--theme-ink)",
        // Buttons do not inherit the page font by default.
        font: "inherit",
        cursor: "pointer",
        textAlign: "left",
        transition: "border-color 160ms ease, background 160ms ease",
      }}
    >
      <span style={{ display: "grid", gap: "0.15rem" }}>
        <span style={{ fontSize: "0.92rem", fontWeight: 600 }}>{label}</span>
        {hint !== undefined && (
          <span id={hintId} style={{ fontSize: "0.78rem", color: "var(--theme-ink-muted)" }}>
            {hint}
          </span>
        )}
      </span>

      <span
        aria-hidden="true"
        style={{
          flexShrink: 0,
          display: "flex",
          alignItems: "center",
          width: "44px",
          height: "24px",
          padding: "2px",
          borderRadius: "999px",
          background: checked
            ? "var(--theme-accent)"
            : "color-mix(in srgb, var(--theme-ink-muted) 45%, transparent)",
          transition: "background 160ms ease",
        }}
      >
        <motion.span
          animate={{ x: checked ? KNOB_TRAVEL_PX : 0 }}
          transition={KNOB_SPRING}
          style={{
            width: "20px",
            height: "20px",
            borderRadius: "50%",
            background: checked ? "var(--theme-accent-ink)" : "var(--theme-ink)",
            boxShadow: "0 1px 3px rgba(0, 0, 0, 0.35)",
          }}
        />
      </span>
    </button>
  );
}
