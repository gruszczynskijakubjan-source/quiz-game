import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { getAnimationPreset } from "../../theme/animation-presets.js";
import { useActiveTheme } from "../../theme/theme-provider.js";

const FLOURISH_LIFETIME_MS = 650;

/**
 * The per-button half of theme.buttonPressAnimationId — every themed button
 * (PrimaryButton, BuzzerButton, the ABCD options) calls `trigger()` from its
 * onClick and renders `<PressFlourish active={isActive} />` as an absolutely
 * positioned child, so "which animation plays on press" stays a theme
 * choice rather than something hardcoded per button.
 */
export function usePressFlourish(): {
  readonly isActive: boolean;
  readonly trigger: () => void;
} {
  const [isActive, setIsActive] = useState(false);
  const timeoutIdRef = useRef<number | undefined>(undefined);

  useEffect(
    () => () => {
      window.clearTimeout(timeoutIdRef.current);
    },
    [],
  );

  function trigger(): void {
    window.clearTimeout(timeoutIdRef.current);
    setIsActive(true);
    timeoutIdRef.current = window.setTimeout(() => setIsActive(false), FLOURISH_LIFETIME_MS);
  }

  return { isActive, trigger };
}

export function PressFlourish({ active }: { readonly active: boolean }): JSX.Element {
  const theme = useActiveTheme();
  const preset = getAnimationPreset(theme.buttonPressAnimationId);

  return (
    <AnimatePresence>
      {active && (
        <motion.span
          aria-hidden="true"
          variants={preset.variants}
          initial="initial"
          animate="animate"
          exit="exit"
          style={{
            position: "absolute",
            inset: 0,
            borderRadius: "inherit",
            pointerEvents: "none",
            background: "radial-gradient(circle, var(--theme-accent) 0%, transparent 70%)",
          }}
        />
      )}
    </AnimatePresence>
  );
}
