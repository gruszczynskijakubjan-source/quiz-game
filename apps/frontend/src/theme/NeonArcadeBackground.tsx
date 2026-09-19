import { useMemo } from "react";

/**
 * An animated 80s-synthwave backdrop for the Neon Arcade theme: a pixel-
 * art car (drawn from a box-shadow "sprite grid" — see CAR_SPRITE below)
 * drives forever across the upper part of the page, above a scrolling
 * perspective grid "road" along the bottom. Rendered behind the whole
 * page, independent of whatever screen is showing. The same "custom
 * in-code theme" escape hatch MagicalEffectsOverlay.tsx uses for
 * Wizarding Academy: a flat Theme (colors/fonts/one animation id) can't
 * express a driving sprite, so this theme gets one bolted on by id
 * (theme-provider.tsx) rather than widening the schema for every theme's
 * sake. The car's wheel-bob uses a `steps()` timing function rather than
 * easing, so it snaps between frames like a low-res sprite instead of
 * smoothly interpolating; the car's horizontal drive stays linear, since
 * a car crossing the screen reads better as continuous motion even with
 * a blocky sprite.
 */

const GRID_CELL_PX = 48;
const GRID_ROWS = 16;

// --- Pixel-art car sprite -------------------------------------------------
// A synthwave car silhouette drawn as a grid of "big pixels" via a single
// element's box-shadow list (one shadow per pixel) — the standard CSS
// pixel-art trick, and the only way to get crisp, hard-edged sprite art
// without a spritesheet image asset. It drives along the grid "road"
// below, looping forever.

const CAR_UNIT_PX = 4;
const CAR_BODY_COLOR = "var(--theme-accent)";
const CAR_WINDOW_COLOR = "var(--theme-ink)";
const CAR_WHEEL_COLOR = "#050505";
const CAR_LIGHT_COLOR = "#fff7cc";

interface SpritePixel {
  readonly col: number;
  readonly row: number;
  readonly color: string;
}

const CAR_SPRITE_PALETTE: Record<string, string> = {
  B: CAR_BODY_COLOR,
  W: CAR_WINDOW_COLOR,
  T: CAR_WHEEL_COLOR,
  L: CAR_LIGHT_COLOR,
};

/**
 * A synthwave car, drawn as ASCII art — one character per pixel, blank
 * (`.`) for transparent — so the sprite's shape is visible directly in
 * source instead of a list of numeric column ranges. Nose points right
 * (the car's lights sit at the row's far end), matching the left-to-right
 * drive direction it animates in below.
 */
const CAR_SPRITE_ROWS: ReadonlyArray<string> = [
  "....................",
  "........BBBBB......",
  "......BBBWWWBBB....",
  "..BBBBBBBBBBBBBBBB..",
  ".LBBBBBBBBBBBBBBBBL.",
  ".BBBBBBBBBBBBBBBBBB.",
  "..BBBBBBBBBBBBBBBB..",
  "...TT..........TT...",
  "...TT..........TT...",
];

const CAR_SPRITE: ReadonlyArray<SpritePixel> = CAR_SPRITE_ROWS.flatMap((rowText, row) =>
  Array.from(rowText).flatMap((symbol, col) => {
    const color = CAR_SPRITE_PALETTE[symbol];
    return color === undefined ? [] : [{ col, row, color }];
  }),
);

function useCarBoxShadow(): string {
  return useMemo(
    () =>
      CAR_SPRITE.map(
        (pixel) => `${pixel.col * CAR_UNIT_PX}px ${pixel.row * CAR_UNIT_PX}px 0 0 ${pixel.color}`,
      ).join(", "),
    [],
  );
}

export function NeonArcadeBackground(): JSX.Element {
  const carBoxShadow = useCarBoxShadow();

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
        @keyframes neonArcadeCarDrive {
          from { transform: translateX(-20vw); }
          to { transform: translateX(120vw); }
        }
        @keyframes neonArcadeCarBob {
          0%, 49% { transform: translateY(0); }
          50%, 100% { transform: translateY(-${CAR_UNIT_PX}px); }
        }
      `}</style>

      <div
        style={{
          position: "absolute",
          top: "22%",
          left: 0,
          width: CAR_UNIT_PX,
          height: CAR_UNIT_PX,
          animation: "neonArcadeCarDrive 9s linear infinite",
        }}
      >
        <div
          style={{
            width: CAR_UNIT_PX,
            height: CAR_UNIT_PX,
            boxShadow: carBoxShadow,
            animation: "neonArcadeCarBob 0.5s steps(1, jump-none) infinite",
          }}
        />
      </div>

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
