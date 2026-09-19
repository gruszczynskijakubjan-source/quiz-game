import { motion } from "framer-motion";

const HALF_DIVISOR = 2;
const MAX_FRACTION = 1;
const GLASS_WIDTH = 22;
const GLASS_HEIGHT = 30;
const GLASS_CENTER_X = GLASS_WIDTH / HALF_DIVISOR;
const GLASS_CENTER_Y = GLASS_HEIGHT / HALF_DIVISOR;
const EDGE_INSET = HALF_DIVISOR;
const NECK_HALF_WIDTH = HALF_DIVISOR;
const SAND_COLUMN_WIDTH = 3.2;
const SAND_MAX_HEIGHT = GLASS_CENTER_Y - EDGE_INSET;
const ROCK_DEGREES = 4;
const ROCK_DURATION_SECONDS = 1.4;
const SAND_STREAM_WIDTH = 1;
const SAND_STREAM_HEIGHT = HALF_DIVISOR;
const SAND_STREAM_DURATION_SECONDS = 0.5;
const SAND_STREAM_DIM_OPACITY = 0.2;
const STROKE_WIDTH = 1.5;
const SAND_OPACITY = 0.85;

/**
 * The Wizarding Academy theme's replacement for PhaseCountdown's progress
 * bar (apps/frontend/src/shared/ui/PhaseCountdown.tsx) — an hourglass whose
 * top/bottom sand levels track `remainingFraction` (1 = phase just opened,
 * 0 = about to expire), rocking gently and with a falling grain in the neck
 * to read as "time is passing" rather than a static icon.
 */
export function HourglassTimer({
  remainingFraction,
}: {
  readonly remainingFraction: number;
}): JSX.Element {
  const clamped = Math.min(MAX_FRACTION, Math.max(0, remainingFraction));
  const topSandHeight = SAND_MAX_HEIGHT * clamped;
  const bottomSandHeight = SAND_MAX_HEIGHT * (1 - clamped);
  const outlinePath = [
    `M${EDGE_INSET},${EDGE_INSET}`,
    `L${GLASS_WIDTH - EDGE_INSET},${EDGE_INSET}`,
    `L${GLASS_CENTER_X + NECK_HALF_WIDTH},${GLASS_CENTER_Y}`,
    `L${GLASS_WIDTH - EDGE_INSET},${GLASS_HEIGHT - EDGE_INSET}`,
    `L${EDGE_INSET},${GLASS_HEIGHT - EDGE_INSET}`,
    `L${GLASS_CENTER_X - NECK_HALF_WIDTH},${GLASS_CENTER_Y}`,
    "Z",
  ].join(" ");

  return (
    <motion.svg
      viewBox={`0 0 ${GLASS_WIDTH} ${GLASS_HEIGHT}`}
      width={GLASS_WIDTH}
      height={GLASS_HEIGHT}
      animate={{ rotate: [-ROCK_DEGREES, ROCK_DEGREES, -ROCK_DEGREES] }}
      transition={{ duration: ROCK_DURATION_SECONDS, repeat: Infinity, ease: "easeInOut" }}
      aria-hidden="true"
    >
      <path
        d={outlinePath}
        fill="none"
        stroke="var(--theme-accent)"
        strokeWidth={STROKE_WIDTH}
        strokeLinejoin="round"
      />
      <rect
        x={GLASS_CENTER_X - SAND_COLUMN_WIDTH / HALF_DIVISOR}
        y={EDGE_INSET + (SAND_MAX_HEIGHT - topSandHeight)}
        width={SAND_COLUMN_WIDTH}
        height={topSandHeight}
        fill="var(--theme-accent)"
        opacity={SAND_OPACITY}
      />
      <rect
        x={GLASS_CENTER_X - SAND_COLUMN_WIDTH / HALF_DIVISOR}
        y={GLASS_HEIGHT - EDGE_INSET - bottomSandHeight}
        width={SAND_COLUMN_WIDTH}
        height={bottomSandHeight}
        fill="var(--theme-accent)"
        opacity={SAND_OPACITY}
      />
      {clamped > 0 && clamped < MAX_FRACTION && (
        <motion.rect
          x={GLASS_CENTER_X - SAND_STREAM_WIDTH / HALF_DIVISOR}
          y={GLASS_CENTER_Y - SAND_STREAM_HEIGHT / HALF_DIVISOR}
          width={SAND_STREAM_WIDTH}
          height={SAND_STREAM_HEIGHT}
          fill="var(--theme-accent)"
          animate={{ opacity: [1, SAND_STREAM_DIM_OPACITY, 1] }}
          transition={{ duration: SAND_STREAM_DURATION_SECONDS, repeat: Infinity }}
        />
      )}
    </motion.svg>
  );
}
