import { useMemo } from "react";

/**
 * A detective's-office backdrop for the Cold Case Files theme: a blinded
 * window down one side throwing soft, striped shafts of light across an
 * otherwise dark room, with cigarette smoke curling up through them, dust
 * hanging in the air, and a vignette plus film grain over the lot.
 * Rendered behind the whole page, independent of whatever screen is
 * showing. The same "custom in-code theme" escape hatch
 * MagicalEffectsOverlay.tsx uses for Wizarding Academy: a flat Theme
 * (colors/fonts/one animation id) can't express a scene like this, so
 * this theme gets one bolted on by id (theme-provider.tsx) rather than
 * widening the schema for every theme's sake.
 *
 * The window is the room's only light — there's no ceiling lamp, because
 * a second source would flatten the long diagonal shafts that make the
 * scene read as noir in the first place. Everything moves slowly and
 * eases rather than snapping: the theme's soundtrack is slow jazz and the
 * motion is pitched to sit under it, smoke taking half a minute to cross
 * the frame. The one exception is the film grain, which jitters on
 * `steps()` because real stock resamples every frame.
 */

// --- Window --------------------------------------------------------------

const WINDOW_LEFT_PERCENT = 6;
const WINDOW_TOP_PERCENT = 12;
const WINDOW_WIDTH_VMIN = 19;
const WINDOW_HEIGHT_VMIN = 41;
/** Slat pitch: a thin dark separator every SLAT_PITCH_PX down the pane. */
const SLAT_SEPARATOR_PX = 3;
const SLAT_PITCH_PX = 11;
const WINDOW_BREATHE_SECONDS = 23;

// --- Light shafts --------------------------------------------------------

interface Shaft {
  readonly id: number;
  readonly angleDeg: number;
  readonly heightVmin: number;
  readonly bandPitchPx: number;
  readonly opacity: number;
  readonly driftSeconds: number;
}

/**
 * Two overlapping fans at slightly different angles and band pitches —
 * one alone reads as a flat striped rectangle, two at a slight spread
 * read as light falling through a slatted window. Kept very faint on
 * purpose: these are meant to be barely-there shafts, not stripes.
 */
const LIGHT_SHAFTS: ReadonlyArray<Shaft> = [
  { id: 0, angleDeg: 25, heightVmin: 44, bandPitchPx: 30, opacity: 0.085, driftSeconds: 31 },
  { id: 1, angleDeg: 31, heightVmin: 38, bandPitchPx: 44, opacity: 0.05, driftSeconds: 43 },
];

/** Each band peaks halfway through its pitch, so the gradient ramps up and back down — soft-edged light rather than a hard stripe. */
const SHAFT_BAND_PEAK_DIVISOR = 2;
const SHAFT_ORIGIN_LEFT_PERCENT = 9;
const SHAFT_ORIGIN_TOP_PERCENT = 20;
/** Long enough to run off the far corner at any aspect ratio. */
const SHAFT_LENGTH_VMAX = 150;
/** Fades each shaft out with distance travelled, so it dies away in the dark instead of ending on an edge. */
const SHAFT_MASK =
  "linear-gradient(90deg, rgba(0,0,0,0.9) 0%, rgba(0,0,0,0.45) 38%, rgba(0,0,0,0.12) 68%, transparent 88%)";

// --- Smoke ---------------------------------------------------------------

interface Wisp {
  readonly id: number;
  readonly leftPercent: number;
  readonly bottomPercent: number;
  readonly widthVmin: number;
  readonly durationSeconds: number;
  readonly delaySeconds: number;
  readonly mirrored: boolean;
}

/**
 * Kept to the window's half of the frame — smoke is only visible where
 * light catches it, and a wisp drifting through the dark right-hand side
 * just reads as a pale blob. Narrow and tall, so they read as columns of
 * haze rather than clouds.
 */
const SMOKE_WISPS: ReadonlyArray<Wisp> = [
  {
    id: 0,
    leftPercent: 13,
    bottomPercent: 14,
    widthVmin: 15,
    durationSeconds: 27,
    delaySeconds: 0,
    mirrored: false,
  },
  {
    id: 1,
    leftPercent: 23,
    bottomPercent: 4,
    widthVmin: 19,
    durationSeconds: 35,
    delaySeconds: 9,
    mirrored: true,
  },
  {
    id: 2,
    leftPercent: 33,
    bottomPercent: 10,
    widthVmin: 17,
    durationSeconds: 31,
    delaySeconds: 18,
    mirrored: false,
  },
  {
    id: 3,
    leftPercent: 43,
    bottomPercent: 2,
    widthVmin: 21,
    durationSeconds: 39,
    delaySeconds: 26,
    mirrored: true,
  },
];

const SMOKE_ASPECT = 2.6;

// --- Dust ----------------------------------------------------------------

const DUST_COUNT = 26;
const DUST_MIN_SIZE_PX = 1;
const DUST_SIZE_JITTER_PX = 2;
const DUST_MIN_DURATION_SECONDS = 19;
const DUST_DURATION_JITTER_SECONDS = 16;
const DUST_MAX_DELAY_SECONDS = 20;
/** Dust only shows where the light is, so it's scattered across the shafts' half of the frame rather than the whole width. */
const DUST_SPREAD_PERCENT = 70;
const FULL_PERCENT = 100;

interface Mote {
  readonly id: number;
  readonly leftPercent: number;
  readonly topPercent: number;
  readonly sizePx: number;
  readonly durationSeconds: number;
  readonly delaySeconds: number;
}

function useDustMotes(): Mote[] {
  return useMemo(
    () =>
      Array.from({ length: DUST_COUNT }, (_unused, id) => ({
        id,
        leftPercent: Math.random() * DUST_SPREAD_PERCENT,
        topPercent: Math.random() * FULL_PERCENT,
        sizePx: DUST_MIN_SIZE_PX + Math.random() * DUST_SIZE_JITTER_PX,
        durationSeconds: DUST_MIN_DURATION_SECONDS + Math.random() * DUST_DURATION_JITTER_SECONDS,
        delaySeconds: Math.random() * DUST_MAX_DELAY_SECONDS,
      })),
    [],
  );
}

// --- Film grain ----------------------------------------------------------

/** Real fractal noise via an inline SVG filter — cheaper and far more convincing than faking grain with stacked gradients. */
const FILM_GRAIN_IMAGE =
  "url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='150' height='150'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.85' numOctaves='3'/%3E%3C/filter%3E%3Crect width='150' height='150' filter='url(%23n)'/%3E%3C/svg%3E\")";
const FILM_GRAIN_OPACITY = 0.055;

export function ColdCaseBackground(): JSX.Element {
  const motes = useDustMotes();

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
        @keyframes coldCaseWindowBreathe {
          0%, 100% { opacity: 0.88; }
          50% { opacity: 1; }
        }
        @keyframes coldCaseShaftDrift {
          0%, 100% { background-position: 0 0; }
          50% { background-position: 0 9px; }
        }
        @keyframes coldCaseSmokeRise {
          0% { transform: translate(0, 12vh) scale(0.6); opacity: 0; }
          25% { opacity: 0.09; }
          65% { opacity: 0.055; }
          100% { transform: translate(9vw, -46vh) scale(1.7); opacity: 0; }
        }
        @keyframes coldCaseDustDrift {
          0% { transform: translate(0, 6vh); opacity: 0; }
          30% { opacity: 0.5; }
          70% { opacity: 0.35; }
          100% { transform: translate(2vw, -8vh); opacity: 0; }
        }
        @keyframes coldCaseGrain {
          0% { background-position: 0 0; }
          25% { background-position: -42px 22px; }
          50% { background-position: 31px -29px; }
          75% { background-position: -19px -11px; }
          100% { background-position: 0 0; }
        }
      `}</style>

      {/* The light the window spills into the room before it hits anything. */}
      <div
        style={{
          position: "absolute",
          inset: 0,
          background:
            "radial-gradient(ellipse 60% 55% at 14% 30%, var(--theme-accent) 0%, transparent 65%)",
          opacity: 0.16,
        }}
      />

      {/* The window itself: a lit pane behind horizontal blind slats. */}
      <div
        style={{
          position: "absolute",
          left: `${WINDOW_LEFT_PERCENT}%`,
          top: `${WINDOW_TOP_PERCENT}%`,
          width: `${WINDOW_WIDTH_VMIN}vmin`,
          height: `${WINDOW_HEIGHT_VMIN}vmin`,
          background:
            "linear-gradient(170deg, var(--theme-ink) 0%, var(--theme-accent) 42%, var(--theme-accent) 100%)",
          boxShadow: "0 0 90px 26px var(--theme-accent)",
          animation: `coldCaseWindowBreathe ${WINDOW_BREATHE_SECONDS}s ease-in-out infinite`,
        }}
      >
        {/* Slats. */}
        <div
          style={{
            position: "absolute",
            inset: 0,
            backgroundImage: `repeating-linear-gradient(180deg, var(--theme-background) 0 ${SLAT_SEPARATOR_PX}px, transparent ${SLAT_SEPARATOR_PX}px ${SLAT_PITCH_PX}px)`,
            opacity: 0.55,
          }}
        />
        {/* Frame. */}
        <div
          style={{
            position: "absolute",
            inset: 0,
            border: "4px solid var(--theme-background)",
            boxShadow: "inset 0 0 0 1px var(--theme-ink-muted)",
          }}
        />
      </div>

      {/* The shafts the slats cut that light into, thrown across the room. */}
      {LIGHT_SHAFTS.map((shaft) => (
        <div
          key={shaft.id}
          style={{
            position: "absolute",
            left: `${SHAFT_ORIGIN_LEFT_PERCENT}%`,
            top: `${SHAFT_ORIGIN_TOP_PERCENT}%`,
            width: `${SHAFT_LENGTH_VMAX}vmax`,
            height: `${shaft.heightVmin}vmin`,
            transformOrigin: "0% 30%",
            transform: `rotate(${shaft.angleDeg}deg)`,
            backgroundImage: `repeating-linear-gradient(180deg, transparent 0, var(--theme-accent) ${Math.round(shaft.bandPitchPx / SHAFT_BAND_PEAK_DIVISOR)}px, transparent ${shaft.bandPitchPx}px)`,
            opacity: shaft.opacity,
            WebkitMaskImage: SHAFT_MASK,
            maskImage: SHAFT_MASK,
            animation: `coldCaseShaftDrift ${shaft.driftSeconds}s ease-in-out infinite`,
          }}
        />
      ))}

      {/*
        Vignette — the corners of the room the window never reaches. Drawn
        before the smoke and dust rather than over them: those two live in
        the air in front of the camera, and painting the vignette on top
        was covering them with flat background colour wherever they drifted
        near an edge, which is most of the frame.
      */}
      <div
        style={{
          position: "absolute",
          inset: 0,
          background:
            "radial-gradient(ellipse 80% 75% at 30% 40%, transparent 22%, var(--theme-background) 92%)",
        }}
      />

      {/* Cigarette smoke, curling up through the shafts. */}
      {SMOKE_WISPS.map((wisp) => (
        <div
          key={wisp.id}
          style={{
            position: "absolute",
            left: `${wisp.leftPercent}%`,
            bottom: `${wisp.bottomPercent}%`,
            width: `${wisp.widthVmin}vmin`,
            height: `${wisp.widthVmin * SMOKE_ASPECT}vmin`,
            transform: wisp.mirrored ? "scaleX(-1)" : undefined,
          }}
        >
          <div
            style={{
              position: "absolute",
              inset: 0,
              borderRadius: "50%",
              background:
                "radial-gradient(ellipse at center, var(--theme-ink-muted) 0%, transparent 58%)",
              animation: `coldCaseSmokeRise ${wisp.durationSeconds}s ease-in-out infinite`,
              animationDelay: `${wisp.delaySeconds}s`,
            }}
          />
        </div>
      ))}

      {/* Dust hanging in the light. */}
      {motes.map((mote) => (
        <div
          key={mote.id}
          style={{
            position: "absolute",
            left: `${mote.leftPercent}%`,
            top: `${mote.topPercent}%`,
            width: mote.sizePx,
            height: mote.sizePx,
            borderRadius: "50%",
            background: "var(--theme-ink)",
            animation: `coldCaseDustDrift ${mote.durationSeconds}s ease-in-out infinite`,
            animationDelay: `${mote.delaySeconds}s`,
          }}
        />
      ))}

      {/* Film grain, resampling every frame the way real stock does. */}
      <div
        style={{
          position: "absolute",
          inset: "-10%",
          backgroundImage: FILM_GRAIN_IMAGE,
          backgroundRepeat: "repeat",
          opacity: FILM_GRAIN_OPACITY,
          animation: "coldCaseGrain 0.7s steps(1) infinite",
        }}
      />
    </div>
  );
}
