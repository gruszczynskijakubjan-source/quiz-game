import { useMemo } from "react";
import { motion } from "framer-motion";

/**
 * The "lots of magic animations/effects" ambient layer for the Wizarding
 * Academy theme — drifting sparkles and embers rendered across the whole
 * viewport, independent of whatever screen is showing. This is exactly
 * the "custom in-code theme" escape hatch theme.ts's doc comment always
 * pointed at: a flat Theme (colors/fonts/one animation id) can't express
 * an ambient particle field, so this theme gets one bolted on by id
 * rather than widening the schema for every theme's sake.
 */

const SPARKLE_COUNT = 22;
const EMBER_COUNT = 10;
const MIN_DURATION_SECONDS = 6;
const DURATION_JITTER_SECONDS = 6;
const MIN_DELAY_SECONDS = 0;
const DELAY_JITTER_SECONDS = 8;
const MIN_SIZE_PX = 2;
const SIZE_JITTER_PX = 4;
const EMBER_MIN_SIZE_PX = 3;
const EMBER_SIZE_JITTER_PX = 5;
const EMBER_PEAK_OPACITY = 0.8;
const EMBER_DRIFT_RIGHT_PX = 24;
const EMBER_DRIFT_LEFT_PX = -12;
const FULL_PERCENT = 100;

interface Particle {
  readonly id: number;
  readonly leftPercent: number;
  readonly sizePx: number;
  readonly durationSeconds: number;
  readonly delaySeconds: number;
}

function useParticles(count: number, minSizePx: number, sizeJitterPx: number): Particle[] {
  return useMemo(
    () =>
      Array.from({ length: count }, (_unused, id) => ({
        id,
        leftPercent: Math.random() * FULL_PERCENT,
        sizePx: minSizePx + Math.random() * sizeJitterPx,
        durationSeconds: MIN_DURATION_SECONDS + Math.random() * DURATION_JITTER_SECONDS,
        delaySeconds: MIN_DELAY_SECONDS + Math.random() * DELAY_JITTER_SECONDS,
      })),
    [count, minSizePx, sizeJitterPx],
  );
}

export function MagicalEffectsOverlay(): JSX.Element {
  const sparkles = useParticles(SPARKLE_COUNT, MIN_SIZE_PX, SIZE_JITTER_PX);
  const embers = useParticles(EMBER_COUNT, EMBER_MIN_SIZE_PX, EMBER_SIZE_JITTER_PX);

  return (
    <div
      aria-hidden="true"
      style={{
        position: "fixed",
        inset: 0,
        overflow: "hidden",
        pointerEvents: "none",
        zIndex: -1,
      }}
    >
      {sparkles.map((sparkle) => (
        <motion.div
          key={`sparkle-${sparkle.id}`}
          initial={{ opacity: 0, y: "110vh" }}
          animate={{ opacity: [0, 1, 1, 0], y: "-10vh" }}
          transition={{
            duration: sparkle.durationSeconds,
            delay: sparkle.delaySeconds,
            repeat: Infinity,
            ease: "linear",
          }}
          style={{
            position: "absolute",
            left: `${sparkle.leftPercent}%`,
            width: sparkle.sizePx,
            height: sparkle.sizePx,
            borderRadius: "50%",
            background: "var(--theme-accent)",
            boxShadow: "0 0 6px 1px var(--theme-accent)",
          }}
        />
      ))}
      {embers.map((ember) => (
        <motion.div
          key={`ember-${ember.id}`}
          initial={{ opacity: 0, x: 0 }}
          animate={{
            opacity: [0, EMBER_PEAK_OPACITY, 0],
            x: [0, EMBER_DRIFT_RIGHT_PX, EMBER_DRIFT_LEFT_PX, 0],
          }}
          transition={{
            duration: ember.durationSeconds,
            delay: ember.delaySeconds,
            repeat: Infinity,
            ease: "easeInOut",
          }}
          style={{
            position: "absolute",
            left: `${ember.leftPercent}%`,
            top: `${(ember.id * FULL_PERCENT) / EMBER_COUNT}%`,
            width: ember.sizePx,
            height: ember.sizePx,
            borderRadius: "50%",
            background: "var(--theme-ink)",
            opacity: 0.5,
            filter: "blur(0.5px)",
          }}
        />
      ))}
    </div>
  );
}
