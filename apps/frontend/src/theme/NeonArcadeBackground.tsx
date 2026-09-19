import { useMemo } from "react";

/**
 * An animated 80s-synthwave backdrop for the Neon Arcade theme: two
 * pixel-art boxers (drawn from box-shadow "sprite grids" — see
 * FIGHTER_FRAME_A/B below, the classic CSS pixel-art trick of one shadow
 * per pixel) throw punches forever in the side gutters, clear of the
 * centered content card, above a scrolling perspective grid "road" along
 * the bottom. Rendered behind the whole page, independent of whatever
 * screen is showing. The same "custom
 * in-code theme" escape hatch MagicalEffectsOverlay.tsx uses for
 * Wizarding Academy: a flat Theme (colors/fonts/one animation id) can't
 * express a fighting-sprite duel, so this theme gets one bolted on by id
 * (theme-provider.tsx) rather than widening the schema for every theme's
 * sake.
 *
 * The punch/guard swap is two hand-drawn frames, not an eased transform —
 * a `box-shadow` list can't interpolate smoothly between two differently
 * shaped pixel sets anyway, so the keyframes below just hard-cut between
 * them each half-cycle, which is exactly the "snap between frames" look
 * real sprite animation has. The right-hand fighter is the same sprite
 * mirrored (`scaleX(-1)`) and offset half a cycle out of phase, so when
 * one throws a punch the other's guarding.
 */

const GRID_CELL_PX = 48;
const GRID_ROWS = 16;

const FIGHTER_UNIT_PX = 8;
const FIGHTER_SKIN_COLOR = "var(--theme-ink)";
const FIGHTER_BODY_COLOR = "var(--theme-accent)";

interface SpritePixel {
  readonly col: number;
  readonly row: number;
  readonly color: string;
}

const FIGHTER_PALETTE: Record<string, string> = {
  H: FIGHTER_SKIN_COLOR,
  B: FIGHTER_BODY_COLOR,
  A: FIGHTER_BODY_COLOR,
  L: FIGHTER_BODY_COLOR,
};

function spriteFromRows(rows: ReadonlyArray<string>): SpritePixel[] {
  return rows.flatMap((rowText, row) =>
    Array.from(rowText).flatMap((symbol, col) => {
      const color = FIGHTER_PALETTE[symbol];
      return color === undefined ? [] : [{ col, row, color }];
    }),
  );
}

/** Guard stance — both arms in, facing right. */
const FIGHTER_FRAME_A: ReadonlyArray<SpritePixel> = spriteFromRows([
  "..HH....",
  "..HH....",
  ".BBBB...",
  "ABBBBB..",
  "ABBBBB..",
  ".BBBB...",
  ".BBBB...",
  ".LL.LL..",
  ".LL.LL..",
]);

/** Punch stance — lead arm extends past the body toward the opponent. */
const FIGHTER_FRAME_B: ReadonlyArray<SpritePixel> = spriteFromRows([
  "..HH....",
  "..HH....",
  ".BBBB...",
  ".BBBBBAA",
  "ABBBBB..",
  ".BBBB...",
  ".BBBB...",
  ".LL.LL..",
  ".LL.LL..",
]);

function boxShadowFor(sprite: ReadonlyArray<SpritePixel>): string {
  return sprite
    .map(
      (pixel) =>
        `${pixel.col * FIGHTER_UNIT_PX}px ${pixel.row * FIGHTER_UNIT_PX}px 0 0 ${pixel.color}`,
    )
    .join(", ");
}

function useFighterBoxShadows(): { readonly frameA: string; readonly frameB: string } {
  return useMemo(
    () => ({ frameA: boxShadowFor(FIGHTER_FRAME_A), frameB: boxShadowFor(FIGHTER_FRAME_B) }),
    [],
  );
}

export function NeonArcadeBackground(): JSX.Element {
  const { frameA, frameB } = useFighterBoxShadows();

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
        @keyframes neonArcadeFighterLeft {
          0%, 49% { box-shadow: ${frameA}; }
          50%, 100% { box-shadow: ${frameB}; }
        }
        @keyframes neonArcadeFighterRight {
          0%, 49% { box-shadow: ${frameB}; }
          50%, 100% { box-shadow: ${frameA}; }
        }
      `}</style>

      <div
        style={{
          position: "absolute",
          left: "4%",
          top: "62%",
          width: FIGHTER_UNIT_PX,
          height: FIGHTER_UNIT_PX,
          animation: "neonArcadeFighterLeft 1.2s steps(1) infinite",
        }}
      />
      <div
        style={{
          position: "absolute",
          right: "4%",
          top: "62%",
          width: FIGHTER_UNIT_PX,
          height: FIGHTER_UNIT_PX,
          transform: "scaleX(-1)",
          animation: "neonArcadeFighterRight 1.2s steps(1) infinite",
        }}
      />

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
