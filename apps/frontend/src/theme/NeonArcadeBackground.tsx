import { useMemo } from "react";

/**
 * An animated 80s-synthwave backdrop for the Neon Arcade theme: a grid of
 * pixel squares spanning the whole viewport, lighting up in a diagonal
 * sweep — like a Tron/digital-grid scan — above a scrolling perspective
 * grid "road" along the bottom. Rendered behind the whole page,
 * independent of whatever screen is showing. The same "custom in-code
 * theme" escape hatch MagicalEffectsOverlay.tsx uses for Wizarding
 * Academy: a flat Theme (colors/fonts/one animation id) can't express a
 * sweeping pixel field, so this theme gets one bolted on by id
 * (theme-provider.tsx) rather than widening the schema for every theme's
 * sake.
 *
 * Every cell shares one `neonArcadeWaveSweep` keyframes animation and
 * duration; the diagonal-sweep look comes entirely from giving each cell
 * a negative `animation-delay` proportional to its (col + row) — CSS
 * treats a negative delay as "already this far into the loop", so cells
 * further down the diagonal light up later without needing a separate
 * keyframes definition per cell.
 */

const GRID_CELL_PX = 48;
const GRID_ROWS = 16;

const WAVE_COLS = 22;
const WAVE_ROWS = 13;
const WAVE_CELL_PX = 3;
const WAVE_STEP_SECONDS = 0.08;
const WAVE_CYCLE_SECONDS = 4;
const FULL_PERCENT = 100;
const WAVE_COLOR_CHOICES = ["var(--theme-accent)", "var(--theme-ink)"] as const;

interface WaveCell {
  readonly col: number;
  readonly row: number;
  readonly leftPercent: number;
  readonly topPercent: number;
  readonly delaySeconds: number;
  readonly color: string;
}

function useWaveCells(): WaveCell[] {
  return useMemo(() => {
    const cells: WaveCell[] = [];

    for (let row = 0; row < WAVE_ROWS; row += 1) {
      for (let col = 0; col < WAVE_COLS; col += 1) {
        cells.push({
          col,
          row,
          leftPercent: (col / (WAVE_COLS - 1)) * FULL_PERCENT,
          topPercent: (row / (WAVE_ROWS - 1)) * FULL_PERCENT,
          delaySeconds: -((col + row) * WAVE_STEP_SECONDS),
          color:
            WAVE_COLOR_CHOICES[(col + row) % WAVE_COLOR_CHOICES.length] ?? "var(--theme-accent)",
        });
      }
    }

    return cells;
  }, []);
}

export function NeonArcadeBackground(): JSX.Element {
  const waveCells = useWaveCells();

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
        @keyframes neonArcadeWaveSweep {
          0% { opacity: 0; }
          4% { opacity: 1; }
          11% { opacity: 0; }
          100% { opacity: 0; }
        }
      `}</style>

      {waveCells.map((cell) => (
        <div
          key={`${cell.col}-${cell.row}`}
          style={{
            position: "absolute",
            left: `${cell.leftPercent}%`,
            top: `${cell.topPercent}%`,
            width: WAVE_CELL_PX,
            height: WAVE_CELL_PX,
            background: cell.color,
            animation: `neonArcadeWaveSweep ${WAVE_CYCLE_SECONDS}s steps(1, jump-none) infinite`,
            animationDelay: `${cell.delaySeconds}s`,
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
