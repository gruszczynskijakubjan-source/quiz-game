import { useMemo } from "react";

/**
 * An animated 80s-synthwave backdrop for the Neon Arcade theme — hard-
 * edged pixel dots strobing across the whole viewport (8-bit sprite dust,
 * not soft glowing stars) over a scrolling perspective grid along the
 * bottom, rendered behind the whole page independent of whatever screen
 * is showing. The same "custom in-code theme" escape hatch
 * MagicalEffectsOverlay.tsx uses for Wizarding Academy: a flat Theme
 * (colors/fonts/one animation id) can't express a scrolling grid or a
 * pixel field, so this theme gets one bolted on by id (theme-provider.tsx)
 * rather than widening the schema for every theme's sake. Every animation
 * here uses a `steps()` timing function rather than easing, so motion
 * snaps between frames like a low-res sprite instead of smoothly
 * interpolating — the actual "pixel art" part of the brief.
 */

const GRID_CELL_PX = 48;
const GRID_ROWS = 16;

const PIXEL_COUNT = 70;
const PIXEL_MIN_SIZE_PX = 2;
const PIXEL_SIZE_STEPS = 3;
const PIXEL_MIN_DURATION_SECONDS = 0.6;
const PIXEL_DURATION_STEPS = 5;
const PIXEL_DURATION_STEP_SECONDS = 0.3;
const PIXEL_MAX_DELAY_SECONDS = 3;
const FULL_PERCENT = 100;
const PIXEL_COLOR_CHOICES = ["var(--theme-accent)", "var(--theme-ink)"] as const;

interface Pixel {
  readonly id: number;
  readonly leftPercent: number;
  readonly topPercent: number;
  readonly sizePx: number;
  readonly durationSeconds: number;
  readonly delaySeconds: number;
  readonly color: string;
}

function usePixels(): Pixel[] {
  return useMemo(
    () =>
      Array.from({ length: PIXEL_COUNT }, (_unused, id) => ({
        id,
        leftPercent: Math.random() * FULL_PERCENT,
        topPercent: Math.random() * FULL_PERCENT,
        sizePx: PIXEL_MIN_SIZE_PX + Math.floor(Math.random() * PIXEL_SIZE_STEPS),
        durationSeconds:
          PIXEL_MIN_DURATION_SECONDS +
          Math.floor(Math.random() * PIXEL_DURATION_STEPS) * PIXEL_DURATION_STEP_SECONDS,
        delaySeconds: Math.random() * PIXEL_MAX_DELAY_SECONDS,
        color: PIXEL_COLOR_CHOICES[id % PIXEL_COLOR_CHOICES.length] ?? "var(--theme-accent)",
      })),
    [],
  );
}

export function NeonArcadeBackground(): JSX.Element {
  const pixels = usePixels();

  return (
    <div
      aria-hidden="true"
      style={{
        position: "fixed",
        inset: 0,
        overflow: "hidden",
        pointerEvents: "none",
        zIndex: -1,
        background:
          "linear-gradient(180deg, var(--theme-background) 0%, var(--theme-background) 40%, var(--theme-surface) 100%)",
      }}
    >
      <style>{`
        @keyframes neonArcadeGridScroll {
          from { background-position-y: 0; }
          to { background-position-y: ${GRID_CELL_PX}px; }
        }
        @keyframes neonArcadePixelBlink {
          0%, 49% { opacity: 1; }
          50%, 100% { opacity: 0; }
        }
      `}</style>

      {pixels.map((pixel) => (
        <div
          key={pixel.id}
          style={{
            position: "absolute",
            left: `${pixel.leftPercent}%`,
            top: `${pixel.topPercent}%`,
            width: pixel.sizePx,
            height: pixel.sizePx,
            background: pixel.color,
            animation: `neonArcadePixelBlink ${pixel.durationSeconds}s steps(1, jump-none) infinite`,
            animationDelay: `${pixel.delaySeconds}s`,
          }}
        />
      ))}

      <div
        style={{
          position: "absolute",
          left: "-50%",
          right: "-50%",
          bottom: 0,
          height: "55%",
          backgroundImage:
            "linear-gradient(var(--theme-accent) 1px, transparent 1px), linear-gradient(90deg, var(--theme-accent) 1px, transparent 1px)",
          backgroundSize: `${GRID_CELL_PX}px ${GRID_CELL_PX}px`,
          backgroundRepeat: "repeat",
          transform: `perspective(${GRID_ROWS * GRID_CELL_PX}px) rotateX(72deg)`,
          transformOrigin: "bottom center",
          opacity: 0.5,
          animation: "neonArcadeGridScroll 1.1s linear infinite",
        }}
      />

      <div
        style={{
          position: "absolute",
          inset: 0,
          background:
            "repeating-linear-gradient(0deg, rgba(0,0,0,0.15) 0px, rgba(0,0,0,0.15) 1px, transparent 1px, transparent 3px)",
        }}
      />
    </div>
  );
}
