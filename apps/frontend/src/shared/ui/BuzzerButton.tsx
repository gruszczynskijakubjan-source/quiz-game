import { motion } from "framer-motion";
import { useGameSessionStore } from "../stores/game-session-store.js";
import { useTranslation } from "../../i18n/i18n-context.js";
import { PressFlourish, usePressFlourish } from "./PressFlourish.js";

/**
 * Part of the Shared UI Kit (docs/18-frontend-component-architecture.md §1).
 * The button itself is always clickable on its first frame — the pulse
 * animation is a purely decorative layer on top, per the device-baseline
 * rule in docs/22-frontend-performance-baseline.md §1 that interactivity
 * must never depend on an animation finishing.
 *
 * An observer gets a line of text where the buzzer would be. Doing it
 * here rather than in each mode's player view is what makes it true of
 * every mode at once — and the server refuses an observer's buzz anyway,
 * so this is the courtesy, not the rule.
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
  const isObserver = useGameSessionStore((state) => state.localIdentity?.role) === "observer";
  // A player whose answer was rejected is out of this question; the server
  // refuses their buzz, so they are told so rather than shown a dead button.
  const isRejected = useGameSessionStore((state) => {
    const playerId = state.localIdentity?.playerId;
    return playerId !== undefined && state.rejectedPlayerIds.includes(playerId);
  });
  const { t } = useTranslation();

  if (isObserver) {
    return (
      <p className="text-muted" style={{ margin: 0, textAlign: "center", fontSize: "0.9rem" }}>
        {t("playerView.observing")}
      </p>
    );
  }

  if (isRejected) {
    return (
      <p
        className="text-muted"
        style={{ margin: 0, textAlign: "center", fontSize: "0.95rem", maxWidth: "18rem" }}
      >
        {t("playerView.rejected")}
      </p>
    );
  }

  function handleClick(): void {
    trigger();
    onBuzz();
  }

  return (
    <motion.button
      className="ui-buzzer"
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
