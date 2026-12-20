/**
 * The Christmas Eve scene: a village under snow at night. A bright star
 * over the rooftops, cottages with lit windows and smoking chimneys,
 * spruces, one big decorated tree, a string of coloured lights along the
 * top and snow falling in front of it all.
 *
 * Like the other scenes it sits `fixed` behind the page, is bolted onto
 * its theme by id (theme-provider.tsx), and holds still for people who ask
 * for less motion. The snow and the lights are laid out by index rather
 * than at random, so the scene is the same on every screen in the room.
 */

const VIEW_BOX = "0 0 1200 700";

const PALETTE = {
  skyTop: "#081326",
  skyLow: "#24466b",
  // Moonlit rather than white: a player's answers sit straight on the
  // ground with no card behind them, in the theme's cream ink.
  groundFar: "#1f3d5e",
  groundMid: "#27496b",
  groundNear: "#2f5275",
  snowMid: "#7f9fc0",
  snowNear: "#dfeaf5",
  spruce: "#174a3a",
  spruceFar: "#1b3f52",
  wall: "#5a3327",
  door: "#2f1a14",
  window: "#ffd777",
  trunk: "#3c2418",
  wire: "#2c5a45",
  star: "#fff6d8",
} as const;

const BULB_COLORS = ["#e5484d", "#f4c95d", "#4cc38a", "#5aa9ff"] as const;

function bulbColor(index: number): string {
  return BULB_COLORS[index % BULB_COLORS.length] ?? BULB_COLORS[0];
}

/** Spreads indexes over 0–1 evenly but without a visible pattern. */
const GOLDEN_RATIO_FRACTION = 0.618034;

function spread(index: number, salt: number): number {
  return (index * GOLDEN_RATIO_FRACTION * salt) % 1;
}

// --- Snow and stars ---------------------------------------------------------

const FULL_PERCENT = 100;

const SNOW = {
  count: 60,
  minSizePx: 2,
  sizeRangePx: 5,
  minSeconds: 9,
  secondsRange: 12,
  minOpacity: 0.35,
  opacityRange: 0.5,
  sizeSalt: 3,
  speedSalt: 5,
  delaySalt: 7,
} as const;

const SNOWFLAKES = Array.from({ length: SNOW.count }, (_unused, id) => {
  const size = spread(id, SNOW.sizeSalt);
  const seconds = SNOW.minSeconds + spread(id, SNOW.speedSalt) * SNOW.secondsRange;

  return {
    id,
    leftPercent: spread(id, 1) * FULL_PERCENT,
    sizePx: SNOW.minSizePx + size * SNOW.sizeRangePx,
    opacity: SNOW.minOpacity + size * SNOW.opacityRange,
    seconds,
    // Negative, so the air is already full of snow when the scene appears.
    delaySeconds: -spread(id, SNOW.delaySalt) * seconds,
  };
});

const STARS = {
  count: 50,
  width: 1200,
  height: 330,
  minRadius: 0.7,
  radiusRange: 1.1,
  twinkleSeconds: 5,
  ySalt: 11,
  radiusSalt: 3,
} as const;

const SKY_STARS = Array.from({ length: STARS.count }, (_unused, id) => ({
  id,
  x: spread(id, 1) * STARS.width,
  y: spread(id, STARS.ySalt) * STARS.height,
  radius: STARS.minRadius + spread(id, STARS.radiusSalt) * STARS.radiusRange,
  delaySeconds: -spread(id, STARS.radiusSalt) * STARS.twinkleSeconds,
}));

// --- String of lights ---------------------------------------------------------

const GARLAND = {
  swags: 6,
  swagWidth: 200,
  bulbsPerSwag: 6,
  /** Just under the top bar, so the bulbs never sit behind its buttons. */
  hangsFrom: "3.5rem",
  topY: 4,
  sag: 34,
  viewHeight: 70,
  bulbDropY: 8,
  blinkSeconds: 2.4,
} as const;

/** Makes t(1 - t) peak at 1, so `sag` is the full depth of the wire. */
const PARABOLA_SCALE = 4;
const HALF = 0.5;

/** Where the wire hangs at `t` (0–1) along one swag: a parabola, lowest in the middle. */
function wireY(t: number): number {
  return GARLAND.topY + GARLAND.sag * PARABOLA_SCALE * t * (1 - t);
}

const GARLAND_BULBS = Array.from(
  { length: GARLAND.swags * GARLAND.bulbsPerSwag },
  (_unused, id) => {
    const swag = Math.floor(id / GARLAND.bulbsPerSwag);
    const t = ((id % GARLAND.bulbsPerSwag) + HALF) / GARLAND.bulbsPerSwag;

    return {
      id,
      x: (swag + t) * GARLAND.swagWidth,
      y: wireY(t) + GARLAND.bulbDropY,
      color: bulbColor(id),
      // Each colour blinks together, a step behind the colour before it.
      delaySeconds: (-GARLAND.blinkSeconds * (id % BULB_COLORS.length)) / BULB_COLORS.length,
    };
  },
);

/** A quadratic curve's control point sits twice as low as the curve itself dips. */
const GARLAND_WIRE = Array.from({ length: GARLAND.swags }, (_unused, swag) => {
  const startX = swag * GARLAND.swagWidth;
  const middleX = startX + GARLAND.swagWidth * HALF;
  const controlY = GARLAND.topY + GARLAND.sag + GARLAND.sag;

  return (
    `M ${startX} ${GARLAND.topY} ` +
    `Q ${middleX} ${controlY} ${startX + GARLAND.swagWidth} ${GARLAND.topY}`
  );
}).join(" ");

function Garland(): JSX.Element {
  return (
    <svg
      viewBox={`0 0 ${GARLAND.swags * GARLAND.swagWidth} ${GARLAND.viewHeight}`}
      style={{ position: "absolute", top: GARLAND.hangsFrom, left: 0, width: "100%" }}
    >
      <path d={GARLAND_WIRE} fill="none" stroke={PALETTE.wire} strokeWidth="3" />
      {GARLAND_BULBS.map((bulb) => (
        <g
          key={bulb.id}
          style={{
            animation: `ceBlink ${GARLAND.blinkSeconds}s ease-in-out infinite`,
            animationDelay: `${bulb.delaySeconds}s`,
          }}
        >
          <circle cx={bulb.x} cy={bulb.y} r="13" fill={bulb.color} opacity="0.22" />
          <ellipse cx={bulb.x} cy={bulb.y} rx="4.5" ry="7" fill={bulb.color} />
        </g>
      ))}
    </svg>
  );
}

// --- Village ------------------------------------------------------------------

interface Placed {
  readonly x: number;
  readonly y: number;
  readonly scale: number;
}

const COTTAGES: ReadonlyArray<Placed> = [
  { x: 60, y: 560, scale: 1 },
  { x: 250, y: 535, scale: 0.75 },
  { x: 800, y: 538, scale: 0.72 },
];

const SPRUCES: ReadonlyArray<Placed> = [
  { x: 25, y: 575, scale: 0.9 },
  { x: 205, y: 570, scale: 1.15 },
  { x: 385, y: 555, scale: 0.8 },
  { x: 440, y: 560, scale: 0.6 },
  { x: 735, y: 558, scale: 0.75 },
  { x: 905, y: 565, scale: 0.95 },
  { x: 1170, y: 580, scale: 1.2 },
];

/** The forest on the far hill: one even row, with the heights varied. */
const FOREST = {
  count: 22,
  spacing: 57,
  baseY: 525,
  minScale: 0.45,
  scaleRange: 0.3,
} as const;

const FAR_SPRUCES: ReadonlyArray<Placed> = Array.from({ length: FOREST.count }, (_unused, id) => ({
  x: id * FOREST.spacing,
  y: FOREST.baseY,
  scale: FOREST.minScale + spread(id, STARS.ySalt) * FOREST.scaleRange,
}));

function place({ x, y, scale }: Placed): string {
  return `translate(${x} ${y}) scale(${scale})`;
}

/** Drawn standing on its own origin, so `place` puts its foot on the snow. */
function Spruce({ at, color }: { readonly at: Placed; readonly color: string }): JSX.Element {
  return (
    <g transform={place(at)}>
      <path
        d="M0 -130 L22 -88 L12 -88 L34 -48 L20 -48 L44 -6 L-44 -6 L-20 -48 L-34 -48 L-12 -88 L-22 -88 Z"
        fill={color}
      />
      <path d="M0 -130 L14 -103 Q4 -108 -2 -100 Q-8 -106 -14 -103 Z" fill={PALETTE.snowMid} />
    </g>
  );
}

const SMOKE = { puffs: 3, seconds: 6 } as const;

/** Evenly staggered, so a chimney always has one puff leaving and one fading. */
const SMOKE_PUFF_DELAYS_SECONDS = Array.from(
  { length: SMOKE.puffs },
  (_unused, puff) => (-puff * SMOKE.seconds) / SMOKE.puffs,
);

/** Left edge and centre of each of a cottage's two windows. */
const COTTAGE_WINDOWS: ReadonlyArray<{ readonly x: number; readonly centreX: number }> = [
  { x: 14, centreX: 24 },
  { x: 86, centreX: 96 },
];

function Cottage({ at }: { readonly at: Placed }): JSX.Element {
  return (
    <g transform={place(at)}>
      {SMOKE_PUFF_DELAYS_SECONDS.map((delay) => (
        <circle
          key={delay}
          cx="92"
          cy="-118"
          r="7"
          fill={PALETTE.snowMid}
          style={{
            animation: `ceSmoke ${SMOKE.seconds}s ease-out infinite`,
            animationDelay: `${delay}s`,
          }}
        />
      ))}
      <rect x="84" y="-112" width="16" height="36" fill={PALETTE.door} />
      <rect x="81" y="-116" width="22" height="7" rx="3" fill={PALETTE.snowNear} />
      <rect x="0" y="-62" width="120" height="66" fill={PALETTE.wall} />
      {/* The roof, under a layer of snow that hangs in scallops off the eaves. */}
      <path
        d="M-14 -56 L60 -112 L134 -56 Q122 -48 110 -56 Q96 -46 82 -56 Q66 -45 50 -56 Q34 -47 20 -56 Q4 -47 -14 -56 Z"
        fill={PALETTE.snowNear}
      />
      <rect x="50" y="-34" width="22" height="38" fill={PALETTE.door} />
      {COTTAGE_WINDOWS.map(({ x, centreX }) => (
        <g key={x}>
          <circle cx={centreX} cy="-26" r="26" fill={PALETTE.window} opacity="0.14" />
          <rect x={x} y="-37" width="20" height="21" fill={PALETTE.window} />
          <path d={`M${centreX} -37 v21 M${x} -27 h20`} stroke={PALETTE.wall} strokeWidth="2.5" />
        </g>
      ))}
    </g>
  );
}

/** Baubles on the big tree, in the tree's own coordinates. */
const BAUBLES: ReadonlyArray<{ readonly x: number; readonly y: number }> = [
  { x: -8, y: -205 },
  { x: 12, y: -182 },
  { x: -26, y: -150 },
  { x: 4, y: -140 },
  { x: 30, y: -128 },
  { x: -44, y: -88 },
  { x: -14, y: -98 },
  { x: 20, y: -84 },
  { x: 50, y: -72 },
  { x: -66, y: -32 },
  { x: -32, y: -42 },
  { x: 2, y: -34 },
  { x: 36, y: -30 },
  { x: 70, y: -24 },
];

const TREETOP_STAR_PATH = "M0 -20 L5 -6 L20 -6 L8 3 L12 18 L0 9 L-12 18 L-8 3 L-20 -6 L-5 -6 Z";

function ChristmasTree(): JSX.Element {
  return (
    <g transform="translate(1045 592) scale(1.15)">
      <ellipse cx="0" cy="6" rx="120" ry="14" fill={PALETTE.window} opacity="0.3" />
      <rect x="-10" y="-14" width="20" height="24" fill={PALETTE.trunk} />
      <path
        d="M0 -250 L42 -176 L24 -178 L66 -108 L42 -110 L92 -12 Q0 8 -92 -12 L-42 -110 L-66 -108 L-24 -178 L-42 -176 Z"
        fill={PALETTE.spruce}
      />
      <g fill="none" stroke={PALETTE.window} strokeOpacity="0.55" strokeWidth="2.5">
        <path d="M-28 -172 Q4 -158 30 -190" />
        <path d="M-50 -108 Q4 -92 50 -136" />
        <path d="M-74 -48 Q4 -38 66 -90" />
      </g>
      {BAUBLES.map(({ x, y }, index) => (
        <circle
          key={`${x},${y}`}
          cx={x}
          cy={y}
          r="5.5"
          fill={bulbColor(index)}
          style={{
            animation: "ceBlink 3.2s ease-in-out infinite",
            animationDelay: `${-index * HALF}s`,
          }}
        />
      ))}
      <circle cx="0" cy="-256" r="60" fill="url(#ce-star-glow)" />
      <path d={TREETOP_STAR_PATH} transform="translate(0 -256)" fill={PALETTE.window} />
    </g>
  );
}

/** The star over the village, left of centre so the question and buzzer never cover it. */
function BethlehemStar(): JSX.Element {
  return (
    <g transform="translate(330 190)">
      <circle r="90" fill="url(#ce-star-glow)" />
      <g fill={PALETTE.star} style={{ animation: "ceStar 4s ease-in-out infinite" }}>
        <path d="M0 -44 L5 -5 L34 0 L5 5 L0 120 L-5 5 L-34 0 L-5 -5 Z" />
        <path d="M0 -18 L4 -4 L18 0 L4 4 L0 18 L-4 4 L-18 0 L-4 -4 Z" transform="rotate(45)" />
      </g>
    </g>
  );
}

const SCENE_STYLES = `
@keyframes ceSnow {
  from { transform: translate3d(0, -4vh, 0); }
  50% { transform: translate3d(3vw, 50vh, 0); }
  to { transform: translate3d(0, 104vh, 0); }
}
@keyframes ceBlink {
  0%, 100% { opacity: 1; }
  50% { opacity: 0.4; }
}
@keyframes ceStar {
  0%, 100% { opacity: 1; }
  50% { opacity: 0.7; }
}
@keyframes ceSmoke {
  from { transform: translate(0, 0); opacity: 0.45; }
  to { transform: translate(16px, -60px); opacity: 0; }
}
@media (prefers-reduced-motion: reduce) {
  .christmas-eve-scene, .christmas-eve-scene * { animation: none !important; }
  .christmas-eve-snow { display: none; }
}
`;

export function ChristmasEveBackground(): JSX.Element {
  return (
    <div
      aria-hidden="true"
      className="christmas-eve-scene"
      style={{
        position: "fixed",
        inset: 0,
        overflow: "hidden",
        pointerEvents: "none",
        zIndex: -2,
        background: `linear-gradient(to bottom, ${PALETTE.skyTop}, ${PALETTE.skyLow} 78%)`,
      }}
    >
      <style>{SCENE_STYLES}</style>

      <svg
        viewBox={VIEW_BOX}
        preserveAspectRatio="xMidYMax slice"
        style={{ position: "absolute", inset: 0, width: "100%", height: "100%" }}
      >
        <defs>
          <radialGradient id="ce-star-glow">
            <stop offset="0%" stopColor={PALETTE.window} stopOpacity="0.5" />
            <stop offset="100%" stopColor={PALETTE.window} stopOpacity="0" />
          </radialGradient>
        </defs>

        {SKY_STARS.map((star) => (
          <circle
            key={star.id}
            cx={star.x}
            cy={star.y}
            r={star.radius}
            fill={PALETTE.snowNear}
            style={{
              animation: `ceBlink ${STARS.twinkleSeconds}s ease-in-out infinite`,
              animationDelay: `${star.delaySeconds}s`,
            }}
          />
        ))}
        <BethlehemStar />

        <path
          d="M0 500 Q160 430 340 490 T700 480 T1010 465 T1200 490 V700 H0 Z"
          fill={PALETTE.groundFar}
        />
        {FAR_SPRUCES.map((at) => (
          <Spruce key={at.x} at={at} color={PALETTE.spruceFar} />
        ))}
        <path d="M0 530 Q250 500 520 535 T1200 525 V700 H0 Z" fill={PALETTE.groundMid} />
        {COTTAGES.map((at) => (
          <Cottage key={at.x} at={at} />
        ))}
        {SPRUCES.map((at) => (
          <Spruce key={at.x} at={at} color={PALETTE.spruce} />
        ))}
        <path d="M0 580 Q300 540 640 590 T1200 580 V700 H0 Z" fill={PALETTE.groundNear} />
        <ChristmasTree />
      </svg>

      <Garland />

      {SNOWFLAKES.map((flake) => (
        <span
          key={flake.id}
          className="christmas-eve-snow"
          style={{
            position: "absolute",
            top: 0,
            left: `${flake.leftPercent}%`,
            width: `${flake.sizePx}px`,
            height: `${flake.sizePx}px`,
            borderRadius: "50%",
            background: "#ffffff",
            opacity: flake.opacity,
            animation: `ceSnow ${flake.seconds}s linear infinite`,
            animationDelay: `${flake.delaySeconds}s`,
          }}
        />
      ))}
    </div>
  );
}
