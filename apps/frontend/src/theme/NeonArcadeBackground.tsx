/**
 * An animated 80s-synthwave backdrop for the Neon Arcade theme: a striped
 * gradient sun setting behind a two-layer city skyline, a glowing horizon,
 * and a pixel-art car parked on a long scrolling perspective grid "road".
 * Rendered behind the whole page, independent of whatever screen is
 * showing. The same "custom in-code theme" escape hatch
 * MagicalEffectsOverlay.tsx uses for Wizarding Academy: a flat Theme
 * (colors/fonts/one animation id) can't express a skyline or a sprite, so
 * this theme gets one bolted on by id (theme-provider.tsx) rather than
 * widening the schema for every theme's sake.
 *
 * Everything is drawn from the theme's own CSS variables, so the scene
 * recolors itself rather than hard-coding Neon Arcade's palette: the
 * skyline's two layers are `--theme-surface` (far, hazier) over
 * `--theme-background` (near, darkest), which is also what gives them
 * depth against the accent-colored horizon glow behind them.
 */

// --- Road ----------------------------------------------------------------

const GRID_CELL_PX = 48;
const GRID_PERSPECTIVE_PX = 620;
const GRID_ROTATE_DEG = 77;
/** The road's height, and so where the horizon sits — everything skyline-side is anchored to the same number. */
const GRID_HEIGHT_PERCENT = 64;

// --- Skyline -------------------------------------------------------------

interface Building {
  readonly leftPercent: number;
  readonly widthPx: number;
  readonly heightPx: number;
  readonly antennaPx?: number;
}

/** Hazier, shorter, denser — reads as "far away" purely through color and scale. */
const FAR_BUILDINGS: ReadonlyArray<Building> = [
  { leftPercent: 0, widthPx: 34, heightPx: 52 },
  { leftPercent: 5, widthPx: 22, heightPx: 80 },
  { leftPercent: 10, widthPx: 30, heightPx: 40 },
  { leftPercent: 15, widthPx: 26, heightPx: 66 },
  { leftPercent: 20, widthPx: 36, heightPx: 34 },
  { leftPercent: 26, widthPx: 24, heightPx: 58 },
  { leftPercent: 32, widthPx: 30, heightPx: 46 },
  { leftPercent: 38, widthPx: 22, heightPx: 72 },
  { leftPercent: 44, widthPx: 28, heightPx: 38 },
  { leftPercent: 50, widthPx: 32, heightPx: 62 },
  { leftPercent: 56, widthPx: 24, heightPx: 42 },
  { leftPercent: 62, widthPx: 30, heightPx: 76 },
  { leftPercent: 68, widthPx: 26, heightPx: 36 },
  { leftPercent: 74, widthPx: 34, heightPx: 56 },
  { leftPercent: 80, widthPx: 22, heightPx: 68 },
  { leftPercent: 86, widthPx: 30, heightPx: 44 },
  { leftPercent: 92, widthPx: 26, heightPx: 60 },
  { leftPercent: 97, widthPx: 30, heightPx: 50 },
];

/** Darkest and tallest, with antennas — the front row. Leaves a gap mid-frame so the sun reads as sitting between two districts. */
const NEAR_BUILDINGS: ReadonlyArray<Building> = [
  { leftPercent: 1, widthPx: 44, heightPx: 94 },
  { leftPercent: 8, widthPx: 30, heightPx: 130, antennaPx: 26 },
  { leftPercent: 14, widthPx: 38, heightPx: 74 },
  { leftPercent: 21, widthPx: 28, heightPx: 110 },
  { leftPercent: 27, widthPx: 42, heightPx: 62 },
  { leftPercent: 34, widthPx: 26, heightPx: 88 },
  { leftPercent: 62, widthPx: 30, heightPx: 84 },
  { leftPercent: 68, widthPx: 34, heightPx: 120, antennaPx: 22 },
  { leftPercent: 75, widthPx: 40, heightPx: 68 },
  { leftPercent: 83, widthPx: 26, heightPx: 136, antennaPx: 30 },
  { leftPercent: 89, widthPx: 38, heightPx: 80 },
  { leftPercent: 95, widthPx: 30, heightPx: 104 },
];

/** How far the whole scene is dimmed toward the background color, so page text stays readable over it. */
const SCENE_VEIL_OPACITY = 0.55;

const FAR_BUILDING_COLOR = "var(--theme-surface)";
const NEAR_BUILDING_COLOR = "var(--theme-background)";
const FAR_WINDOW_OPACITY = 0.3;
const NEAR_WINDOW_OPACITY = 0.5;
const ANTENNA_WIDTH_PX = 2;
const BEACON_SIZE_PX = 4;

/** Accent-colored vertical stripes, chopped into a window grid by horizontal bands of the building's own color. */
function windowPattern(buildingColor: string): string {
  return [
    `repeating-linear-gradient(0deg, ${buildingColor} 0 3px, transparent 3px 7px)`,
    "repeating-linear-gradient(90deg, var(--theme-accent) 0 2px, transparent 2px 6px)",
  ].join(", ");
}

// --- Pixel-art car (rear view) -------------------------------------------

const CAR_UNIT_PX = 8;
const CAR_BODY_COLOR = "var(--theme-accent)";
const CAR_TRIM_COLOR = "var(--theme-accent-ink)";
const CAR_GLASS_COLOR = "var(--theme-ink)";
const CAR_LIGHT_COLOR = "#ff5c3a";
const CAR_WHEEL_COLOR = "#050505";

const CAR_PALETTE: Record<string, string> = {
  R: CAR_BODY_COLOR,
  D: CAR_TRIM_COLOR,
  G: CAR_GLASS_COLOR,
  T: CAR_LIGHT_COLOR,
  K: CAR_WHEEL_COLOR,
};

/** A wedge-shaped 80s supercar seen from behind: roof, rear glass, rear wing on its supports, wide body, taillight bars, plate recess, tyres. */
const CAR_SPRITE_ROWS: ReadonlyArray<string> = [
  ".......DDDDDDDDDD.......",
  "......RRGGGGGGGGRR......",
  ".....RRGGGGGGGGGGRR.....",
  "...DDDDDDDDDDDDDDDDDD...",
  "....RR............RR....",
  "..RRRRRRRRRRRRRRRRRRRR..",
  ".RRRRRRRRRRRRRRRRRRRRRR.",
  ".TTTRRRRRRRRRRRRRRRRTTT.",
  ".TTTRRRRRRRRRRRRRRRRTTT.",
  ".RRRRRRRRRRRRRRRRRRRRRR.",
  "RRRRRRRRDDDDDDDDRRRRRRRR",
  "RRRRRRRRDDDDDDDDRRRRRRRR",
  ".DDDDDDDDDDDDDDDDDDDDDD.",
  "KKKK................KKKK",
];

const CAR_COLS = CAR_SPRITE_ROWS[0]?.length ?? 0;
const CAR_ROWS = CAR_SPRITE_ROWS.length;

const CAR_BOX_SHADOW = CAR_SPRITE_ROWS.flatMap((rowText, row) =>
  Array.from(rowText).flatMap((symbol, col) => {
    const color = CAR_PALETTE[symbol];
    return color === undefined
      ? []
      : [`${col * CAR_UNIT_PX}px ${row * CAR_UNIT_PX}px 0 0 ${color}`];
  }),
).join(", ");

const TAILLIGHT_ROW = 7;
const TAILLIGHT_ROW_SPAN = 2;
const TAILLIGHT_COL_SPAN = 3;
const TAILLIGHT_LEFT_COL = 1;
const TAILLIGHT_RIGHT_COL = 20;

function taillightStyle(col: number): React.CSSProperties {
  return {
    position: "absolute",
    left: col * CAR_UNIT_PX,
    top: TAILLIGHT_ROW * CAR_UNIT_PX,
    width: TAILLIGHT_COL_SPAN * CAR_UNIT_PX,
    height: TAILLIGHT_ROW_SPAN * CAR_UNIT_PX,
    background: CAR_LIGHT_COLOR,
    animation: "neonArcadeTaillight 2.8s ease-in-out infinite",
  };
}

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
        background: "var(--theme-background)",
      }}
    >
      <style>{`
        @keyframes neonArcadeGridScroll {
          from { background-position-y: 0; }
          to { background-position-y: ${GRID_CELL_PX}px; }
        }
        @keyframes neonArcadeTaillight {
          0%, 100% { box-shadow: 0 0 10px 2px ${CAR_LIGHT_COLOR}; }
          50% { box-shadow: 0 0 18px 5px ${CAR_LIGHT_COLOR}; }
        }
        @keyframes neonArcadeBeacon {
          0%, 60% { opacity: 1; }
          70%, 100% { opacity: 0.1; }
        }
      `}</style>

      {/* The sun: a vertical gradient sphere with the classic scanline cut-outs across its lower half. */}
      <div
        style={{
          position: "absolute",
          left: "50%",
          bottom: `${GRID_HEIGHT_PERCENT}%`,
          width: "36vmin",
          height: "36vmin",
          borderRadius: "50%",
          overflow: "hidden",
          transform: "translate(-50%, 22%)",
          background:
            "linear-gradient(180deg, var(--theme-accent) 0%, var(--theme-accent) 35%, var(--theme-ink-muted) 100%)",
        }}
      >
        <div
          style={{
            position: "absolute",
            left: 0,
            right: 0,
            top: "42%",
            bottom: 0,
            backgroundImage:
              "repeating-linear-gradient(0deg, var(--theme-background) 0 3px, transparent 3px 11px)",
          }}
        />
      </div>

      {/* Horizon haze behind the skyline — what the buildings silhouette against. */}
      <div
        style={{
          position: "absolute",
          left: 0,
          right: 0,
          bottom: `${GRID_HEIGHT_PERCENT}%`,
          height: "22vmin",
          transform: "translateY(35%)",
          background:
            "radial-gradient(ellipse 55% 100% at 50% 100%, var(--theme-accent) 0%, transparent 72%)",
          opacity: 0.35,
        }}
      />

      <SkylineLayer
        buildings={FAR_BUILDINGS}
        color={FAR_BUILDING_COLOR}
        windowOpacity={FAR_WINDOW_OPACITY}
        opacity={0.85}
      />
      <SkylineLayer
        buildings={NEAR_BUILDINGS}
        color={NEAR_BUILDING_COLOR}
        windowOpacity={NEAR_WINDOW_OPACITY}
        opacity={1}
      />

      {/* The horizon line itself — a hard, glowing edge where the road meets the city. */}
      <div
        style={{
          position: "absolute",
          left: 0,
          right: 0,
          bottom: `${GRID_HEIGHT_PERCENT}%`,
          height: 2,
          background: "var(--theme-accent)",
          boxShadow: "0 0 16px 3px var(--theme-accent)",
        }}
      />

      {/* The road: long, scrolling toward the viewer, fading out into the horizon. */}
      <div
        style={{
          position: "absolute",
          left: "-60%",
          right: "-60%",
          bottom: 0,
          height: `${GRID_HEIGHT_PERCENT}%`,
          backgroundImage:
            "linear-gradient(var(--theme-accent) 1px, transparent 1px), linear-gradient(90deg, var(--theme-accent) 1px, transparent 1px)",
          backgroundSize: `${GRID_CELL_PX}px ${GRID_CELL_PX}px`,
          backgroundRepeat: "repeat",
          transform: `perspective(${GRID_PERSPECTIVE_PX}px) rotateX(${GRID_ROTATE_DEG}deg)`,
          transformOrigin: "bottom center",
          opacity: 0.55,
          WebkitMaskImage: "linear-gradient(180deg, transparent 0%, black 14%, black 100%)",
          maskImage: "linear-gradient(180deg, transparent 0%, black 14%, black 100%)",
          animation: "neonArcadeGridScroll 1.4s linear infinite",
        }}
      />

      {/* The car, facing away from the viewer — parked off-centre, in the gutter the page's own centred content leaves empty. */}
      <div
        style={{
          position: "absolute",
          left: "16%",
          bottom: "11%",
          width: CAR_COLS * CAR_UNIT_PX,
          height: CAR_ROWS * CAR_UNIT_PX,
          transform: "translateX(-50%)",
        }}
      >
        <div style={{ width: CAR_UNIT_PX, height: CAR_UNIT_PX, boxShadow: CAR_BOX_SHADOW }} />
        <div style={taillightStyle(TAILLIGHT_LEFT_COL)} />
        <div style={taillightStyle(TAILLIGHT_RIGHT_COL)} />
        <div
          style={{
            position: "absolute",
            left: CAR_UNIT_PX,
            top: CAR_ROWS * CAR_UNIT_PX,
            width: (CAR_COLS - TAILLIGHT_ROW_SPAN) * CAR_UNIT_PX,
            height: CAR_UNIT_PX,
            background:
              "radial-gradient(ellipse at center, var(--theme-accent) 0%, transparent 70%)",
            opacity: 0.4,
            filter: "blur(3px)",
          }}
        />
      </div>

      {/* Veil — keeps the scene a backdrop rather than something the page's own text has to compete with. */}
      <div
        style={{
          position: "absolute",
          inset: 0,
          background: "var(--theme-background)",
          opacity: SCENE_VEIL_OPACITY,
        }}
      />

      {/* CRT scanlines over everything. */}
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

function SkylineLayer({
  buildings,
  color,
  windowOpacity,
  opacity,
}: {
  readonly buildings: ReadonlyArray<Building>;
  readonly color: string;
  readonly windowOpacity: number;
  readonly opacity: number;
}): JSX.Element {
  return (
    <div
      style={{
        position: "absolute",
        left: 0,
        right: 0,
        bottom: `${GRID_HEIGHT_PERCENT}%`,
        height: "40vmin",
        opacity,
      }}
    >
      {buildings.map((building) => (
        <div
          key={`${building.leftPercent}-${building.heightPx}`}
          style={{
            position: "absolute",
            left: `${building.leftPercent}%`,
            bottom: 0,
            width: building.widthPx,
            height: building.heightPx,
            background: color,
          }}
        >
          <div
            style={{
              position: "absolute",
              inset: 0,
              backgroundImage: windowPattern(color),
              opacity: windowOpacity,
            }}
          />
          {building.antennaPx !== undefined && (
            <>
              <div
                style={{
                  position: "absolute",
                  left: "50%",
                  bottom: building.heightPx,
                  width: ANTENNA_WIDTH_PX,
                  height: building.antennaPx,
                  marginLeft: -ANTENNA_WIDTH_PX,
                  background: color,
                }}
              />
              <div
                style={{
                  position: "absolute",
                  left: "50%",
                  bottom: building.heightPx + building.antennaPx,
                  width: BEACON_SIZE_PX,
                  height: BEACON_SIZE_PX,
                  marginLeft: -BEACON_SIZE_PX,
                  background: "var(--theme-accent)",
                  boxShadow: "0 0 8px 2px var(--theme-accent)",
                  animation: "neonArcadeBeacon 2.2s steps(1) infinite",
                }}
              />
            </>
          )}
        </div>
      ))}
    </div>
  );
}
