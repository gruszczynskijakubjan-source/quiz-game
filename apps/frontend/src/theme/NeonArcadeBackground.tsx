/**
 * An animated 80s-synthwave backdrop for the Neon Arcade theme: the
 * classic scene — a glowing gradient sun over a silhouetted city skyline,
 * a pixel-art car viewed from behind parked on a scrolling perspective
 * grid "road". Rendered behind the whole page, independent of whatever
 * screen is showing. The same "custom in-code theme" escape hatch
 * MagicalEffectsOverlay.tsx uses for Wizarding Academy: a flat Theme
 * (colors/fonts/one animation id) can't express a skyline or a parked
 * car, so this theme gets one bolted on by id (theme-provider.tsx)
 * rather than widening the schema for every theme's sake.
 *
 * The car's body is a static box-shadow "sprite grid" (the standard CSS
 * pixel-art trick — one shadow per pixel); its taillights are two
 * separate absolutely-positioned rects layered on top so they can blink
 * independently of the (otherwise unanimated) body.
 */

const GRID_CELL_PX = 48;
const GRID_ROWS = 16;

// --- Skyline -------------------------------------------------------------

interface Building {
  readonly leftPercent: number;
  readonly widthPx: number;
  readonly heightPx: number;
}

const SKYLINE_BUILDINGS: ReadonlyArray<Building> = [
  { leftPercent: 3, widthPx: 40, heightPx: 70 },
  { leftPercent: 10, widthPx: 26, heightPx: 110 },
  { leftPercent: 16, widthPx: 34, heightPx: 60 },
  { leftPercent: 24, widthPx: 22, heightPx: 90 },
  { leftPercent: 30, widthPx: 30, heightPx: 50 },
  { leftPercent: 62, widthPx: 28, heightPx: 55 },
  { leftPercent: 68, widthPx: 24, heightPx: 95 },
  { leftPercent: 75, widthPx: 32, heightPx: 65 },
  { leftPercent: 84, widthPx: 26, heightPx: 105 },
  { leftPercent: 91, widthPx: 36, heightPx: 75 },
];

// --- Pixel-art car (rear view) --------------------------------------------

const CAR_UNIT_PX = 9;
const CAR_BODY_COLOR = "var(--theme-accent)";
const CAR_GLASS_COLOR = "var(--theme-ink)";
const CAR_WHEEL_COLOR = "#050505";

interface SpritePixel {
  readonly col: number;
  readonly row: number;
  readonly color: string;
}

const CAR_PALETTE: Record<string, string> = {
  R: CAR_BODY_COLOR,
  G: CAR_GLASS_COLOR,
  K: CAR_WHEEL_COLOR,
};

const CAR_SPRITE_ROWS: ReadonlyArray<string> = [
  "...RRRRRR...",
  "..RGGGGGGR..",
  ".RRRRRRRRRR.",
  "..RRRRRRRR..",
  "RRRRRRRRRRRR",
  "RRRRRRRRRRRR",
  "KK........KK",
];

const CAR_SPRITE: ReadonlyArray<SpritePixel> = CAR_SPRITE_ROWS.flatMap((rowText, row) =>
  Array.from(rowText).flatMap((symbol, col) => {
    const color = CAR_PALETTE[symbol];
    return color === undefined ? [] : [{ col, row, color }];
  }),
);

const CAR_BOX_SHADOW = CAR_SPRITE.map(
  (pixel) => `${pixel.col * CAR_UNIT_PX}px ${pixel.row * CAR_UNIT_PX}px 0 0 ${pixel.color}`,
).join(", ");

const CAR_TAILLIGHT_ROW = 3;
const CAR_TAILLIGHT_LEFT_COL = 0;
const CAR_TAILLIGHT_RIGHT_COL = 10;
const CAR_TAILLIGHT_WIDTH_COLS = 2;

export function NeonArcadeBackground(): JSX.Element {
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
          "linear-gradient(180deg, var(--theme-background) 0%, var(--theme-background) 55%, var(--theme-surface) 100%)",
      }}
    >
      <style>{`
        @keyframes neonArcadeGridScroll {
          from { background-position-y: 0; }
          to { background-position-y: ${GRID_CELL_PX}px; }
        }
        @keyframes neonArcadeTaillightBlink {
          0%, 80% { opacity: 1; }
          90% { opacity: 0.25; }
          100% { opacity: 1; }
        }
      `}</style>

      {/* The retro sun — a vertical gradient sphere, classic synthwave. */}
      <div
        style={{
          position: "absolute",
          left: "50%",
          top: "10%",
          width: "34vmin",
          height: "34vmin",
          borderRadius: "50%",
          transform: "translateX(-50%)",
          background: "linear-gradient(180deg, var(--theme-accent) 0%, var(--theme-surface) 100%)",
        }}
      />
      {/* Horizontal bands cut across the sun's lower half, the other half of the classic look. */}
      <div
        style={{
          position: "absolute",
          left: "50%",
          top: "20%",
          width: "34vmin",
          height: "18vmin",
          transform: "translateX(-50%)",
          background:
            "repeating-linear-gradient(0deg, var(--theme-background) 0px, var(--theme-background) 3px, transparent 3px, transparent 9px)",
        }}
      />

      {/* City skyline silhouette along the horizon. */}
      <div style={{ position: "absolute", left: 0, right: 0, top: "38%", height: "12%" }}>
        {SKYLINE_BUILDINGS.map((building) => (
          <div
            key={building.leftPercent}
            style={{
              position: "absolute",
              left: `${building.leftPercent}%`,
              bottom: 0,
              width: building.widthPx,
              height: building.heightPx,
              background: "var(--theme-surface)",
            }}
          />
        ))}
      </div>

      {/* The scrolling perspective grid "road". */}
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

      {/* The car, parked facing away from the viewer on the road. */}
      <div
        style={{
          position: "absolute",
          left: "50%",
          bottom: "6%",
          width: CAR_UNIT_PX,
          height: CAR_UNIT_PX,
          transform: "translateX(-50%)",
        }}
      >
        <div style={{ width: CAR_UNIT_PX, height: CAR_UNIT_PX, boxShadow: CAR_BOX_SHADOW }} />
        <div
          style={{
            position: "absolute",
            left: CAR_TAILLIGHT_LEFT_COL * CAR_UNIT_PX,
            top: CAR_TAILLIGHT_ROW * CAR_UNIT_PX,
            width: CAR_TAILLIGHT_WIDTH_COLS * CAR_UNIT_PX,
            height: CAR_UNIT_PX,
            background: "var(--theme-accent)",
            boxShadow: "0 0 6px 1px var(--theme-accent)",
            animation: "neonArcadeTaillightBlink 2.4s ease-in-out infinite",
          }}
        />
        <div
          style={{
            position: "absolute",
            left: CAR_TAILLIGHT_RIGHT_COL * CAR_UNIT_PX,
            top: CAR_TAILLIGHT_ROW * CAR_UNIT_PX,
            width: CAR_TAILLIGHT_WIDTH_COLS * CAR_UNIT_PX,
            height: CAR_UNIT_PX,
            background: "var(--theme-accent)",
            boxShadow: "0 0 6px 1px var(--theme-accent)",
            animation: "neonArcadeTaillightBlink 2.4s ease-in-out infinite",
          }}
        />
      </div>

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
