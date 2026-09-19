import { motion } from "framer-motion";
import { PressFlourish, usePressFlourish } from "./PressFlourish.js";

/**
 * Part of the Shared UI Kit (docs/18-frontend-component-architecture.md §1).
 * The button itself is always clickable on its first frame — the pulse
 * animation is a purely decorative layer on top, per the device-baseline
 * rule in docs/22-frontend-performance-baseline.md §1 that interactivity
 * must never depend on an animation finishing.
 */

const PULSE_PEAK_SCALE = 1.03;
const PULSE_ANIMATION = {
  scale: [1, PULSE_PEAK_SCALE, 1],
};

const PULSE_DURATION_SECONDS = 1.6;
const PULSE_TRANSITION = {
  duration: PULSE_DURATION_SECONDS,
  repeat: Infinity,
  ease: "easeInOut" as const,
};

export function BuzzerButton({
  label,
  disabled,
  onBuzz,
}: {
  readonly label: string;
  readonly disabled: boolean;
  readonly onBuzz: () => void;
}): JSX.Element {
  const { isActive, trigger } = usePressFlourish();

  function handleClick(): void {
    trigger();
    onBuzz();
  }

  return (
    <motion.button
      type="button"
      onClick={handleClick}
      disabled={disabled}
      whileTap={{ scale: 0.94 }}
      animate={disabled ? false : PULSE_ANIMATION}
      transition={PULSE_TRANSITION}
      style={{
        position: "relative",
        overflow: "hidden",
        width: "12rem",
        height: "12rem",
        borderRadius: "50%",
        border: "none",
        background: disabled ? "var(--theme-ink-muted)" : "var(--theme-accent)",
        color: "var(--theme-accent-ink)",
        fontFamily: "var(--theme-font-display)",
        fontWeight: 700,
        fontSize: "1.1rem",
        cursor: disabled ? "not-allowed" : "pointer",
      }}
    >
      {label}
      <PressFlourish active={isActive} />
    </motion.button>
  );
}
