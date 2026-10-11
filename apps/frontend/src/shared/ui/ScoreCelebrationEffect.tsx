import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { getAnimationPreset } from "../../theme/animation-presets.js";
import { useActiveTheme } from "../../theme/theme-provider.js";
import { useGameSessionStore } from "../stores/game-session-store.js";
import { CheckerTile } from "../../theme/CheckerTile.js";

const CELEBRATION_LIFETIME_MS = 1200;
const CHECKER_FLIP_PRESET_ID = "checkerFlip";

/**
 * Renders theme.correctAnswerAnimationId's one-shot burst, full-screen,
 * whenever any player's total score increases — for every connected
 * client, not just whoever answered, so a correct answer reads as an
 * event the whole room shares rather than something only the scorer sees.
 * Mirrors BuzzSoundEffect.tsx's "renders nothing except its effect, reacts
 * to a store field changing" shape, generalized from a sound to a visual.
 */
export function ScoreCelebrationEffect(): JSX.Element | null {
  const playerScores = useGameSessionStore((state) => state.playerScores);
  const theme = useActiveTheme();
  const previousTotalsRef = useRef<Map<string, number>>(new Map());
  const timeoutIdRef = useRef<number | undefined>(undefined);
  const [isActive, setIsActive] = useState(false);

  useEffect(() => {
    const previousTotals = previousTotalsRef.current;
    let anyoneScored = false;

    for (const score of playerScores) {
      const total = score.systemPoints + score.manualPoints;
      const previousTotal = previousTotals.get(score.playerId) ?? 0;

      if (total > previousTotal) {
        anyoneScored = true;
      }

      previousTotals.set(score.playerId, total);
    }

    if (!anyoneScored) {
      return;
    }

    window.clearTimeout(timeoutIdRef.current);
    setIsActive(true);
    timeoutIdRef.current = window.setTimeout(() => setIsActive(false), CELEBRATION_LIFETIME_MS);
  }, [playerScores]);

  useEffect(() => () => window.clearTimeout(timeoutIdRef.current), []);

  const preset = getAnimationPreset(theme.correctAnswerAnimationId);

  return (
    <div
      aria-hidden="true"
      style={{
        position: "fixed",
        inset: 0,
        pointerEvents: "none",
        zIndex: 40,
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
      }}
    >
      <AnimatePresence>
        {isActive && (
          <motion.div
            variants={preset.variants}
            initial="initial"
            animate="animate"
            exit="exit"
            style={{
              width: "60vmin",
              height: "60vmin",
              borderRadius: "50%",
              // Toon City flips a checkerboard tile instead of the usual glow.
              background:
                preset.id === CHECKER_FLIP_PRESET_ID
                  ? "transparent"
                  : "radial-gradient(circle, var(--theme-accent) 0%, transparent 70%)",
            }}
          >
            {preset.id === CHECKER_FLIP_PRESET_ID && <CheckerTile />}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
