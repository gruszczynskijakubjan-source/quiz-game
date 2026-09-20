import { useMemo } from "react";

/**
 * The hall the Wizarding Academy theme's sparkles were already drifting
 * through, now actually drawn: an arcade of lancet windows with moonlight
 * coming through them, a ceiling open onto a starfield, and candles
 * hanging in the air between the two.
 *
 * MagicalEffectsOverlay stays as it is and keeps rendering above this.
 * Particles on their own read as an effect applied to a page; giving them
 * somewhere to be is what makes them motes in candlelight. The two
 * layers are separate files because they are separate things — one is the
 * room, the other is what drifts in it.
 *
 * Everything is drawn from the theme tokens, so this stays a theme's
 * scene rather than a second fixed palette: gold is the flames, cream the
 * moonlight and the wax, and the surface tone the stone.
 */

const VIEW_BOX = "0 0 1200 700";

/**
 * The arcade. A lancet arch is two arcs struck from the opposite
 * springing point, so the radius equals the span and the apex lands
 * `span * sin(60°)` above the springing line — that relationship is what
 * makes the arch pointed instead of round, and why these three numbers
 * cannot be chosen independently.
 */
const ARCH_HALF_SPAN = 75;
const ARCH_SPAN = ARCH_HALF_SPAN + ARCH_HALF_SPAN;
const ARCH_SPRING_Y = 430;
const ARCH_APEX_Y = 300;
const ARCH_BASE_Y = 700;
/** Started half an arch off-frame, so the arcade runs past both edges rather than stopping at them. */
const ARCH_COUNT = 9;
const ARCH_ORIGINS: ReadonlyArray<number> = Array.from(
  { length: ARCH_COUNT },
  (_unused, index) => index * ARCH_SPAN - ARCH_HALF_SPAN,
);

function archPath(x: number): string {
  const apexX = x + ARCH_HALF_SPAN;

  return (
    `M ${x} ${ARCH_BASE_Y} L ${x} ${ARCH_SPRING_Y} ` +
    `A ${ARCH_SPAN} ${ARCH_SPAN} 0 0 1 ${apexX} ${ARCH_APEX_Y} ` +
    `A ${ARCH_SPAN} ${ARCH_SPAN} 0 0 1 ${x + ARCH_SPAN} ${ARCH_SPRING_Y} ` +
    `L ${x + ARCH_SPAN} ${ARCH_BASE_Y} Z`
  );
}

/**
 * Which windows the moon is actually behind. Lighting every one of them
 * evenly reads as a strip light rather than as a moon somewhere off to
 * one side.
 */
interface MoonShaft {
  readonly id: number;
  readonly archIndex: number;
  readonly driftPx: number;
  readonly opacity: number;
}

const MOON_SHAFTS: ReadonlyArray<MoonShaft> = [
  { id: 0, archIndex: 2, driftPx: 210, opacity: 0.1 },
  { id: 1, archIndex: 3, driftPx: 250, opacity: 0.07 },
  { id: 2, archIndex: 6, driftPx: -230, opacity: 0.06 },
];

interface Candle {
  readonly id: number;
  readonly leftPercent: number;
  readonly topPercent: number;
  /** Distance, essentially: the far candles are small, dim and high. */
  readonly scale: number;
  readonly opacity: number;
  readonly bobSeconds: number;
  readonly bobDelaySeconds: number;
  readonly flickerSeconds: number;
}

/**
 * Placed by hand rather than scattered randomly: the sizes have to fall
 * off with height for the hall to have any depth, and a random field
 * puts big near candles up by the ceiling.
 */
const CANDLES: ReadonlyArray<Candle> = [
  {
    id: 0,
    leftPercent: 7,
    topPercent: 44,
    scale: 1,
    opacity: 0.9,
    bobSeconds: 7.5,
    bobDelaySeconds: 0,
    flickerSeconds: 2.3,
  },
  {
    id: 1,
    leftPercent: 16,
    topPercent: 29,
    scale: 0.7,
    opacity: 0.7,
    bobSeconds: 9,
    bobDelaySeconds: -2.1,
    flickerSeconds: 1.9,
  },
  {
    id: 2,
    leftPercent: 25,
    topPercent: 50,
    scale: 1.15,
    opacity: 0.95,
    bobSeconds: 8.2,
    bobDelaySeconds: -4.4,
    flickerSeconds: 2.7,
  },
  {
    id: 3,
    leftPercent: 33,
    topPercent: 22,
    scale: 0.52,
    opacity: 0.55,
    bobSeconds: 10.5,
    bobDelaySeconds: -1.2,
    flickerSeconds: 2.1,
  },
  {
    id: 4,
    leftPercent: 41,
    topPercent: 38,
    scale: 0.82,
    opacity: 0.78,
    bobSeconds: 7.8,
    bobDelaySeconds: -5.6,
    flickerSeconds: 1.7,
  },
  {
    id: 5,
    leftPercent: 50,
    topPercent: 26,
    scale: 0.6,
    opacity: 0.6,
    bobSeconds: 9.6,
    bobDelaySeconds: -3.3,
    flickerSeconds: 2.5,
  },
  {
    id: 6,
    leftPercent: 58,
    topPercent: 47,
    scale: 1.05,
    opacity: 0.9,
    bobSeconds: 8.6,
    bobDelaySeconds: -6.8,
    flickerSeconds: 2,
  },
  {
    id: 7,
    leftPercent: 67,
    topPercent: 31,
    scale: 0.68,
    opacity: 0.68,
    bobSeconds: 10,
    bobDelaySeconds: -0.7,
    flickerSeconds: 2.9,
  },
  {
    id: 8,
    leftPercent: 75,
    topPercent: 20,
    scale: 0.48,
    opacity: 0.5,
    bobSeconds: 11.2,
    bobDelaySeconds: -4.9,
    flickerSeconds: 1.8,
  },
  {
    id: 9,
    leftPercent: 83,
    topPercent: 42,
    scale: 0.92,
    opacity: 0.84,
    bobSeconds: 8,
    bobDelaySeconds: -2.6,
    flickerSeconds: 2.4,
  },
  {
    id: 10,
    leftPercent: 92,
    topPercent: 33,
    scale: 0.75,
    opacity: 0.72,
    bobSeconds: 9.3,
    bobDelaySeconds: -7.4,
    flickerSeconds: 2.2,
  },
  {
    id: 11,
    leftPercent: 3,
    topPercent: 24,
    scale: 0.55,
    opacity: 0.56,
    bobSeconds: 10.8,
    bobDelaySeconds: -5.1,
    flickerSeconds: 2.6,
  },
];

/** The halo swells over two flickers, so it reads as the light pooling rather than as the flame itself. */
const HALO_PERIOD_IN_FLICKERS = 2;

const STAR_COUNT = 46;
/** The sky only occupies the top of the frame, above the arcade's apexes. */
const STAR_FIELD_HEIGHT_PERCENT = 38;
const STAR_MIN_SIZE_PX = 1;
const STAR_SIZE_JITTER_PX = 1.8;
const STAR_MIN_TWINKLE_SECONDS = 3;
const STAR_TWINKLE_JITTER_SECONDS = 5;
const FULL_PERCENT = 100;

interface Star {
  readonly id: number;
  readonly leftPercent: number;
  readonly topPercent: number;
  readonly sizePx: number;
  readonly twinkleSeconds: number;
  readonly twinkleDelaySeconds: number;
}

function useStars(): ReadonlyArray<Star> {
  return useMemo(
    () =>
      Array.from({ length: STAR_COUNT }, (_unused, id) => ({
        id,
        leftPercent: Math.random() * FULL_PERCENT,
        topPercent: Math.random() * STAR_FIELD_HEIGHT_PERCENT,
        sizePx: STAR_MIN_SIZE_PX + Math.random() * STAR_SIZE_JITTER_PX,
        twinkleSeconds: STAR_MIN_TWINKLE_SECONDS + Math.random() * STAR_TWINKLE_JITTER_SECONDS,
        twinkleDelaySeconds: -Math.random() * STAR_TWINKLE_JITTER_SECONDS,
      })),
    [],
  );
}

export function WizardingHallBackground(): JSX.Element {
  const stars = useStars();

  return (
    <div
      aria-hidden="true"
      style={{
        position: "fixed",
        inset: 0,
        overflow: "hidden",
        pointerEvents: "none",
        zIndex: -2,
        background: "var(--theme-background)",
      }}
    >
      <style>{`
        @keyframes waTwinkle {
          0%, 100% { opacity: 0.2; }
          50% { opacity: 0.95; }
        }
        @keyframes waCandleBob {
          0%, 100% { transform: translateY(0); }
          50% { transform: translateY(-9px); }
        }
        @keyframes waFlameFlicker {
          0%, 100% { opacity: 1; transform: scale(1, 1); }
          31% { opacity: 0.72; transform: scale(0.92, 0.86); }
          58% { opacity: 1; transform: scale(1.04, 1.1); }
          79% { opacity: 0.85; transform: scale(0.97, 0.94); }
        }
        @keyframes waHaloBreathe {
          0%, 100% { opacity: 0.75; }
          44% { opacity: 1; }
          72% { opacity: 0.62; }
        }
        @keyframes waShaftDrift {
          0%, 100% { opacity: 0.85; }
          50% { opacity: 1; }
        }
      `}</style>

      {/* The ceiling, open onto a sky. */}
      <div
        style={{
          position: "absolute",
          inset: 0,
          background:
            "radial-gradient(ellipse 70% 50% at 50% -6%, rgba(90, 116, 200, 0.16), transparent 70%)",
        }}
      />
      {stars.map((star) => (
        <div
          key={star.id}
          style={{
            position: "absolute",
            left: `${star.leftPercent}%`,
            top: `${star.topPercent}%`,
            width: `${star.sizePx}px`,
            height: `${star.sizePx}px`,
            borderRadius: "50%",
            background: "var(--theme-ink)",
            animation: `waTwinkle ${star.twinkleSeconds}s ease-in-out infinite`,
            animationDelay: `${star.twinkleDelaySeconds}s`,
          }}
        />
      ))}

      <svg
        viewBox={VIEW_BOX}
        preserveAspectRatio="xMidYMid slice"
        style={{ position: "absolute", inset: 0, width: "100%", height: "100%" }}
      >
        <defs>
          {/* Night outside the windows: brightest at the head, gone by the sill. */}
          <linearGradient id="wa-window" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="var(--theme-ink)" stopOpacity="0.09" />
            <stop offset="45%" stopColor="var(--theme-ink)" stopOpacity="0.028" />
            <stop offset="100%" stopColor="var(--theme-ink)" stopOpacity="0" />
          </linearGradient>

          {/* A shaft is brightest where it leaves the window and gone before the floor. */}
          <linearGradient id="wa-shaft" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="var(--theme-ink)" stopOpacity="0.5" />
            <stop offset="100%" stopColor="var(--theme-ink)" stopOpacity="0" />
          </linearGradient>

          <filter id="wa-soften" x="-40%" y="-40%" width="180%" height="180%">
            <feGaussianBlur stdDeviation="22" />
          </filter>

          {/* Shafts only exist inside their own window. */}
          {MOON_SHAFTS.map((shaft) => (
            <clipPath key={shaft.id} id={`wa-shaft-clip-${shaft.id}`}>
              <path d={archPath(ARCH_ORIGINS[shaft.archIndex] ?? 0)} />
            </clipPath>
          ))}
        </defs>

        {/* The wall the arcade is cut into. */}
        <rect
          x="0"
          y={ARCH_APEX_Y}
          width="1200"
          height="400"
          fill="var(--theme-surface)"
          opacity="0.5"
        />

        {/* The openings. */}
        {ARCH_ORIGINS.map((x) => (
          <path key={x} d={archPath(x)} fill="url(#wa-window)" />
        ))}

        {/* Moonlight coming through a few of them. */}
        {MOON_SHAFTS.map((shaft) => {
          const origin = ARCH_ORIGINS[shaft.archIndex] ?? 0;

          return (
            <g
              key={shaft.id}
              clipPath={`url(#wa-shaft-clip-${shaft.id})`}
              opacity={shaft.opacity}
              style={{ animation: "waShaftDrift 11s ease-in-out infinite" }}
            >
              <path
                d={
                  `M ${origin} ${ARCH_APEX_Y} ` +
                  `L ${origin + ARCH_SPAN} ${ARCH_APEX_Y} ` +
                  `L ${origin + ARCH_SPAN + shaft.driftPx} ${ARCH_BASE_Y} ` +
                  `L ${origin + shaft.driftPx} ${ARCH_BASE_Y} Z`
                }
                fill="url(#wa-shaft)"
                filter="url(#wa-soften)"
              />
            </g>
          );
        })}

        {/* The stonework itself, so the arcade reads as cut rather than painted. */}
        <g fill="none" stroke="var(--theme-ink-muted)" strokeOpacity="0.2" strokeWidth="2">
          {ARCH_ORIGINS.map((x) => (
            <path key={x} d={archPath(x)} />
          ))}
        </g>
      </svg>

      {/*
        The hall falls away toward the floor. Page content sits over the
        lower half with no card behind it in places, and the arcade's lit
        openings run all the way down to the bottom edge.
      */}
      <div
        style={{
          position: "absolute",
          inset: 0,
          background: "linear-gradient(to bottom, transparent 46%, var(--theme-background) 96%)",
        }}
      />

      {/* Candles hanging between the sky and the arcade. */}
      {CANDLES.map((candle) => (
        <div
          key={candle.id}
          style={{
            position: "absolute",
            left: `${candle.leftPercent}%`,
            top: `${candle.topPercent}%`,
            transform: `scale(${candle.scale})`,
            opacity: candle.opacity,
          }}
        >
          {/*
            The bob lives on its own element: the outer one already owns a
            transform for the candle's distance, and an animation on the
            same element would replace it rather than compose with it.
          */}
          <div
            style={{
              position: "relative",
              width: "10px",
              animation: `waCandleBob ${candle.bobSeconds}s ease-in-out infinite`,
              animationDelay: `${candle.bobDelaySeconds}s`,
            }}
          >
            <div
              style={{
                position: "absolute",
                left: "50%",
                top: "-30px",
                width: "72px",
                height: "72px",
                marginLeft: "-36px",
                borderRadius: "50%",
                background:
                  "radial-gradient(circle, color-mix(in srgb, var(--theme-accent) 38%, transparent), transparent 70%)",
                animation: `waHaloBreathe ${candle.flickerSeconds * HALO_PERIOD_IN_FLICKERS}s ease-in-out infinite`,
                animationDelay: `${candle.bobDelaySeconds}s`,
              }}
            />
            <div
              style={{
                position: "relative",
                width: "7px",
                height: "13px",
                margin: "0 auto 1px",
                borderRadius: "50% 50% 44% 44%",
                background:
                  "radial-gradient(ellipse at 50% 72%, var(--theme-ink), var(--theme-accent) 58%, transparent 78%)",
                transformOrigin: "50% 100%",
                animation: `waFlameFlicker ${candle.flickerSeconds}s ease-in-out infinite`,
                animationDelay: `${candle.bobDelaySeconds}s`,
              }}
            />
            <div
              style={{
                position: "relative",
                width: "6px",
                height: "26px",
                margin: "0 auto",
                borderRadius: "2px",
                background:
                  "linear-gradient(to bottom, var(--theme-ink), color-mix(in srgb, var(--theme-ink) 12%, transparent))",
              }}
            />
          </div>
        </div>
      ))}
    </div>
  );
}
