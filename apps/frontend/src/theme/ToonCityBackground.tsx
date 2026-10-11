import type { CSSProperties } from "react";

/**
 * The Toon City scene: a cartoon town under a bright sky, in the clean,
 * flat style of mid-2000s cartoon-channel idents. Flat-coloured buildings
 * outlined in black, windows that light up one by one, a water tower, a
 * blinking antenna and a checkerboard billboard on the rooftops, puffy
 * outlined clouds drifting past, an elevated railway with a little yellow
 * train crossing now and then, and a black-and-white checkerboard
 * pavement along the bottom.
 *
 * Deliberately calm: a handful of slow movements rather than a busy
 * screen, so it reads as a place, not a distraction. Like the other
 * scenes it is bolted onto its theme by id (theme-provider.tsx), sits
 * `fixed` behind the page, and holds still for people who ask for less
 * motion.
 */

const INK = "#111111";
const OUTLINE = "3px solid #111111";

const PALETTE = {
  skyTop: "#6cc8ff",
  skyHorizon: "#d9f2ff",
  sun: "#ffd23f",
  farCity: "#a9dcf7",
  windowOn: "#fff3b0",
  windowOff: "#2b3440",
  train: "#ffc20e",
  track: "#5b6574",
  antennaLight: "#ff4d4d",
} as const;

// --- Clouds -------------------------------------------------------------------

interface Cloud {
  readonly top: string;
  readonly width: string;
  readonly seconds: number;
  readonly delaySeconds: number;
}

const CLOUDS: ReadonlyArray<Cloud> = [
  { top: "28%", width: "22vmin", seconds: 95, delaySeconds: -20 },
  { top: "38%", width: "15vmin", seconds: 120, delaySeconds: -75 },
  { top: "24%", width: "18vmin", seconds: 140, delaySeconds: -110 },
  { top: "44%", width: "12vmin", seconds: 105, delaySeconds: -45 },
];

function CloudShape(): JSX.Element {
  return (
    <svg viewBox="0 0 120 60" width="100%">
      <path
        d="M20 50 Q4 50 6 38 Q8 26 22 28 Q24 12 42 12 Q56 4 68 16 Q82 8 92 22 Q112 20 112 36 Q114 50 98 50 Z"
        fill="#ffffff"
        stroke={INK}
        strokeWidth="3.5"
        strokeLinejoin="round"
      />
    </svg>
  );
}

// --- Buildings --------------------------------------------------------------------

type Rooftop = "none" | "waterTower" | "antenna" | "billboard" | "dome";

interface Building {
  readonly left: string;
  readonly width: string;
  readonly heightVh: number;
  readonly color: string;
  readonly rooftop: Rooftop;
  /** Seconds offset for the window that switches on and off, so they don't blink together. */
  readonly windowDelaySeconds: number;
}

const BUILDINGS: ReadonlyArray<Building> = [
  {
    left: "-1%",
    width: "11%",
    heightVh: 30,
    color: "#ff6f61",
    rooftop: "antenna",
    windowDelaySeconds: 0,
  },
  {
    left: "9%",
    width: "9%",
    heightVh: 22,
    color: "#7c5cff",
    rooftop: "none",
    windowDelaySeconds: 3,
  },
  {
    left: "17%",
    width: "12%",
    heightVh: 38,
    color: "#3ec1d3",
    rooftop: "waterTower",
    windowDelaySeconds: 6,
  },
  {
    left: "28%",
    width: "8%",
    heightVh: 26,
    color: "#ffd23f",
    rooftop: "dome",
    windowDelaySeconds: 1.5,
  },
  {
    left: "35%",
    width: "10%",
    heightVh: 18,
    color: "#6bd36b",
    rooftop: "none",
    windowDelaySeconds: 4.5,
  },
  {
    left: "55%",
    width: "10%",
    heightVh: 20,
    color: "#ff9f43",
    rooftop: "none",
    windowDelaySeconds: 2,
  },
  {
    left: "64%",
    width: "12%",
    heightVh: 34,
    color: "#7c5cff",
    rooftop: "billboard",
    windowDelaySeconds: 5,
  },
  {
    left: "75%",
    width: "9%",
    heightVh: 24,
    color: "#ff6f61",
    rooftop: "dome",
    windowDelaySeconds: 7,
  },
  {
    left: "83%",
    width: "11%",
    heightVh: 40,
    color: "#3ec1d3",
    rooftop: "antenna",
    windowDelaySeconds: 2.5,
  },
  {
    left: "93%",
    width: "9%",
    heightVh: 27,
    color: "#6bd36b",
    rooftop: "waterTower",
    windowDelaySeconds: 3.5,
  },
];

const PAVEMENT_HEIGHT = "6vh";
const TRACK = { bottom: "31vh", seconds: 24 } as const;

const KEYFRAMES = `
@keyframes toonCityCloud {
  from { transform: translateX(-30vmin); }
  to { transform: translateX(calc(100vw + 30vmin)); }
}
@keyframes toonCityWindow {
  0%, 45% { background: ${PALETTE.windowOff}; }
  50%, 95% { background: ${PALETTE.windowOn}; }
  100% { background: ${PALETTE.windowOff}; }
}
@keyframes toonCityBlink {
  0%, 70% { opacity: 1; }
  75%, 100% { opacity: 0.15; }
}
@keyframes toonCityTrain {
  0% { transform: translateX(-60vmin); }
  45%, 100% { transform: translateX(calc(100vw + 10vmin)); }
}
@keyframes toonCitySun {
  0%, 100% { transform: scale(1); }
  50% { transform: scale(1.04); }
}
@media (prefers-reduced-motion: reduce) {
  .toon-city-scene, .toon-city-scene * { animation: none !important; }
}
`;

const WINDOW_GRID = {
  columns: 3,
  rowsPerVh: 0.16,
  minRows: 3,
  /** Every so many windows, one is dark — offices aren't all lit at once. */
  darkEvery: 4,
} as const;

/** The building's windows: an even grid of outlined panes, most lit, a few dark. */
function Windows({ heightVh }: { readonly heightVh: number }): JSX.Element {
  const rows = Math.max(WINDOW_GRID.minRows, Math.round(heightVh * WINDOW_GRID.rowsPerVh));
  const panes = Array.from({ length: rows * WINDOW_GRID.columns }, (_, index) => index);

  return (
    <div
      style={{
        position: "absolute",
        inset: "9% 14% 8%",
        display: "grid",
        gridTemplateColumns: `repeat(${WINDOW_GRID.columns}, 1fr)`,
        gridTemplateRows: `repeat(${rows}, 1fr)`,
        gap: "16% 18%",
      }}
    >
      {panes.map((index) => (
        <div
          key={index}
          style={{
            border: "2px solid #111111",
            borderRadius: 3,
            background:
              (index + rows) % WINDOW_GRID.darkEvery === 0 ? PALETTE.windowOff : PALETTE.windowOn,
          }}
        />
      ))}
    </div>
  );
}

function RooftopFeature({ kind }: { readonly kind: Rooftop }): JSX.Element | null {
  const base: CSSProperties = { position: "absolute", left: "50%", bottom: "100%" };

  switch (kind) {
    case "antenna":
      return (
        <div style={{ ...base, width: 4, height: "7vh", marginLeft: -2, background: INK }}>
          <div
            style={{
              position: "absolute",
              top: -8,
              left: -5,
              width: 14,
              height: 14,
              borderRadius: "50%",
              background: PALETTE.antennaLight,
              border: "2px solid #111111",
              animation: "toonCityBlink 1.6s steps(1) infinite",
            }}
          />
        </div>
      );
    case "waterTower":
      return (
        <div style={{ ...base, width: "60%", marginLeft: "-30%", height: "6vh" }}>
          <div
            style={{
              position: "absolute",
              top: 0,
              left: "10%",
              right: "10%",
              height: "65%",
              background: "#c47a43",
              border: OUTLINE,
              borderRadius: "40% 40% 6px 6px",
            }}
          />
          <div
            style={{
              position: "absolute",
              bottom: 0,
              left: "22%",
              width: 4,
              height: "40%",
              background: INK,
            }}
          />
          <div
            style={{
              position: "absolute",
              bottom: 0,
              right: "22%",
              width: 4,
              height: "40%",
              background: INK,
            }}
          />
        </div>
      );
    case "billboard":
      return (
        <div
          style={{
            ...base,
            width: "86%",
            marginLeft: "-43%",
            height: "7vh",
            marginBottom: 8,
            border: OUTLINE,
            backgroundColor: "#ffffff",
            backgroundImage:
              "conic-gradient(#111111 25%, transparent 0 50%, #111111 0 75%, transparent 0)",
            backgroundSize: "18px 18px",
          }}
        />
      );
    case "dome":
      return (
        <div
          style={{
            ...base,
            width: "70%",
            marginLeft: "-35%",
            height: "4vh",
            marginBottom: -3,
            background: "#ffffff",
            border: OUTLINE,
            borderRadius: "999px 999px 0 0",
          }}
        />
      );
    default:
      return null;
  }
}

function BuildingBlock({ building }: { readonly building: Building }): JSX.Element {
  return (
    <div
      style={{
        position: "absolute",
        left: building.left,
        bottom: PAVEMENT_HEIGHT,
        width: building.width,
        height: `${building.heightVh}vh`,
        background: building.color,
        border: OUTLINE,
        borderBottom: "none",
        borderRadius: "8px 8px 0 0",
      }}
    >
      <RooftopFeature kind={building.rooftop} />
      <Windows heightVh={building.heightVh} />
      {/* One window that someone keeps switching on and off. */}
      <div
        style={{
          position: "absolute",
          right: "8%",
          top: "4%",
          width: "14%",
          height: "4%",
          border: "2px solid #111111",
          borderRadius: 3,
          animation: `toonCityWindow 9s steps(1) ${building.windowDelaySeconds}s infinite`,
        }}
      />
    </div>
  );
}

function Train(): JSX.Element {
  const car: CSSProperties = {
    width: "14vmin",
    height: "5.5vmin",
    background: PALETTE.train,
    border: OUTLINE,
    borderRadius: "1.6vmin",
    position: "relative",
    backgroundImage: `repeating-linear-gradient(90deg, transparent 0 12%, #ffffff 12% 30%, transparent 30% 38%)`,
    backgroundSize: "100% 45%",
    backgroundPosition: "0 30%",
    backgroundRepeat: "no-repeat",
  };

  return (
    <div
      style={{
        position: "absolute",
        left: 0,
        bottom: `calc(${TRACK.bottom} + 6px)`,
        display: "flex",
        gap: 6,
        animation: `toonCityTrain ${TRACK.seconds}s linear infinite`,
      }}
    >
      <div style={car} />
      <div style={car} />
      <div style={{ ...car, borderRadius: "1.6vmin 4vmin 1.6vmin 1.6vmin" }} />
    </div>
  );
}

export function ToonCityBackground(): JSX.Element {
  return (
    <div
      aria-hidden="true"
      className="toon-city-scene"
      style={{
        position: "fixed",
        inset: 0,
        overflow: "hidden",
        pointerEvents: "none",
        zIndex: -1,
        background: `linear-gradient(180deg, ${PALETTE.skyTop} 0%, ${PALETTE.skyHorizon} 75%)`,
      }}
    >
      <style>{KEYFRAMES}</style>

      {/* The sun. */}
      <div
        style={{
          position: "absolute",
          right: "8%",
          top: "26%",
          width: "14vmin",
          height: "14vmin",
          borderRadius: "50%",
          background: PALETTE.sun,
          border: "4px solid #111111",
          animation: "toonCitySun 6s ease-in-out infinite",
        }}
      />

      {CLOUDS.map((cloud) => (
        <div
          key={cloud.top}
          style={{
            position: "absolute",
            left: 0,
            top: cloud.top,
            width: cloud.width,
            animation: `toonCityCloud ${cloud.seconds}s linear ${cloud.delaySeconds}s infinite`,
          }}
        >
          <CloudShape />
        </div>
      ))}

      {/* The far city: flat, pale silhouettes behind everything. */}
      <div
        style={{
          position: "absolute",
          left: 0,
          right: 0,
          bottom: PAVEMENT_HEIGHT,
          height: "30vh",
          background: PALETTE.farCity,
          clipPath:
            "polygon(0 60%, 6% 60%, 6% 30%, 12% 30%, 12% 50%, 20% 50%, 20% 20%, 25% 20%, 25% 45%, 33% 45%, 33% 35%, 41% 35%, 41% 55%, 48% 55%, 48% 15%, 53% 15%, 53% 40%, 60% 40%, 60% 28%, 68% 28%, 68% 50%, 75% 50%, 75% 25%, 81% 25%, 81% 45%, 88% 45%, 88% 32%, 94% 32%, 94% 52%, 100% 52%, 100% 100%, 0 100%)",
        }}
      />

      {/* The elevated railway: a beam on pillars, with the train running along it. */}
      <div
        style={{
          position: "absolute",
          left: 0,
          right: 0,
          bottom: TRACK.bottom,
          height: 10,
          background: PALETTE.track,
          borderTop: OUTLINE,
          borderBottom: OUTLINE,
        }}
      />
      {["12%", "38%", "62%", "88%"].map((left) => (
        <div
          key={left}
          style={{
            position: "absolute",
            left,
            bottom: PAVEMENT_HEIGHT,
            width: 14,
            height: `calc(${TRACK.bottom} - ${PAVEMENT_HEIGHT})`,
            background: PALETTE.track,
            borderLeft: OUTLINE,
            borderRight: OUTLINE,
          }}
        />
      ))}
      <Train />

      {BUILDINGS.map((building) => (
        <BuildingBlock key={building.left} building={building} />
      ))}

      {/* The checkerboard pavement. */}
      <div
        style={{
          position: "absolute",
          left: 0,
          right: 0,
          bottom: 0,
          height: PAVEMENT_HEIGHT,
          borderTop: "4px solid #111111",
          backgroundColor: "#ffffff",
          backgroundImage:
            "conic-gradient(#111111 25%, transparent 0 50%, #111111 0 75%, transparent 0)",
          backgroundSize: "3vh 3vh",
        }}
      />
    </div>
  );
}
