import { useMemo } from "react";

/**
 * An animated 80s-synthwave backdrop for the Neon Arcade theme — a
 * twinkling starfield across the whole viewport over a scrolling
 * perspective grid along the bottom, the classic retro-arcade look —
 * rendered behind the whole page, independent of whatever screen is
 * showing. The same "custom in-code theme" escape hatch
 * MagicalEffectsOverlay.tsx uses for Wizarding Academy: a flat Theme
 * (colors/fonts/one animation id) can't express a scrolling grid or a
 * starfield, so this theme gets one bolted on by id (theme-provider.tsx)
 * rather than widening the schema for every theme's sake. The grid scroll
 * is a plain CSS @keyframes loop (looping a background-position offset
 * forever needs no JS-driven re-renders); the stars vary their own
 * per-star timing via inline style so the twinkle doesn't read as a
 * single uniform pulse.
 */

const GRID_CELL_PX = 48;
const GRID_ROWS = 16;

const STAR_COUNT = 60;
const STAR_MIN_SIZE_PX = 1;
const STAR_SIZE_JITTER_PX = 2;
const STAR_MIN_DURATION_SECONDS = 1.5;
const STAR_DURATION_JITTER_SECONDS = 2.5;
const STAR_MAX_DELAY_SECONDS = 4;
const FULL_PERCENT = 100;

interface Star {
  readonly id: number;
  readonly leftPercent: number;
  readonly topPercent: number;
  readonly sizePx: number;
  readonly durationSeconds: number;
  readonly delaySeconds: number;
}

function useStars(): Star[] {
  return useMemo(
    () =>
      Array.from({ length: STAR_COUNT }, (_unused, id) => ({
        id,
        leftPercent: Math.random() * FULL_PERCENT,
        topPercent: Math.random() * FULL_PERCENT,
        sizePx: STAR_MIN_SIZE_PX + Math.random() * STAR_SIZE_JITTER_PX,
        durationSeconds: STAR_MIN_DURATION_SECONDS + Math.random() * STAR_DURATION_JITTER_SECONDS,
        delaySeconds: Math.random() * STAR_MAX_DELAY_SECONDS,
      })),
    [],
  );
}

export function NeonArcadeBackground(): JSX.Element {
  const stars = useStars();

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
        @keyframes neonArcadeStarTwinkle {
          0%, 100% { opacity: 0.15; transform: scale(0.8); }
          50% { opacity: 1; transform: scale(1.3); }
        }
      `}</style>

      {stars.map((star) => (
        <div
          key={star.id}
          style={{
            position: "absolute",
            left: `${star.leftPercent}%`,
            top: `${star.topPercent}%`,
            width: star.sizePx,
            height: star.sizePx,
            borderRadius: "50%",
            background: "var(--theme-ink)",
            boxShadow: "0 0 4px 1px var(--theme-accent)",
            animation: `neonArcadeStarTwinkle ${star.durationSeconds}s ease-in-out infinite`,
            animationDelay: `${star.delaySeconds}s`,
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
