import { useMemo } from "react";
import officeSceneUrl from "./scenes/cold-case-office.jpg";

/**
 * A detective's-office backdrop for the Cold Case Files theme. The room
 * itself is a still image (scenes/cold-case-office.jpg); everything this
 * component adds on top is motion — drifting light shafts along the ones
 * the photo already has, smoke rising off the ashtray, dust turning in
 * the window light, and film grain over the lot. Rendered behind the
 * whole page, independent of whatever screen is showing.
 *
 * Drawing the room in CSS was the obvious first attempt and it looked
 * terrible: repeating-gradient "blinds" read as banding, not as a window.
 * A photograph carries the detail; CSS only has to carry the life. The
 * same "custom in-code theme" escape hatch MagicalEffectsOverlay.tsx uses
 * for Wizarding Academy: a flat Theme (colors/fonts/one animation id)
 * can't express a scene like this, so this theme gets one bolted on by id
 * (theme-provider.tsx) rather than widening the schema for every theme.
 *
 * Everything moves slowly and eases rather than snapping — the theme's
 * soundtrack is slow jazz and the motion is pitched to sit under it,
 * smoke taking half a minute to climb the frame. The one exception is the
 * film grain, which jitters on `steps()` because real stock resamples
 * every frame.
 *
 * The overlays are positioned as percentages against the photo's own
 * composition (window upper left, desk and ashtray lower right), so they
 * stay roughly registered to it as `cover` crops the image at different
 * aspect ratios.
 */

// --- Light shafts --------------------------------------------------------

interface Shaft {
  readonly id: number;
  readonly angleDeg: number;
  readonly heightVmin: number;
  readonly bandPitchPx: number;
  readonly opacity: number;
  readonly driftSeconds: number;
}

/** Two faint fans at a slight spread, laid along the shafts already in the photo so they read as those shafts breathing rather than as new ones. */
const LIGHT_SHAFTS: ReadonlyArray<Shaft> = [
  { id: 0, angleDeg: 37, heightVmin: 28, bandPitchPx: 34, opacity: 0.06, driftSeconds: 29 },
  { id: 1, angleDeg: 43, heightVmin: 22, bandPitchPx: 48, opacity: 0.035, driftSeconds: 41 },
];

/** Each band peaks halfway through its pitch, so the gradient ramps up and back down — soft-edged light rather than a hard stripe. */
const SHAFT_BAND_PEAK_DIVISOR = 2;
const SHAFT_ORIGIN_LEFT_PERCENT = 29;
const SHAFT_ORIGIN_TOP_PERCENT = 9;
/**
 * Short, and masked out well before the end. The photo's shafts die
 * around the middle of the room; running these any further just lays
 * stripes over the dark bottom-right corner, which reads as banding
 * rather than light — the exact failure the CSS-drawn version had.
 */
const SHAFT_LENGTH_VMAX = 62;
const SHAFT_MASK =
  "linear-gradient(90deg, rgba(0,0,0,0.8) 0%, rgba(0,0,0,0.34) 26%, rgba(0,0,0,0.08) 46%, transparent 62%)";

// --- Smoke ---------------------------------------------------------------

interface Wisp {
  readonly id: number;
  readonly leftPercent: number;
  readonly widthVmin: number;
  readonly durationSeconds: number;
  readonly delaySeconds: number;
  readonly mirrored: boolean;
}

/**
 * Anchored over the cup at the desk's right rather than the ashtray a
 * little further in: the ashtray sits directly behind the page's centred
 * content card, so smoke rising off it would spend its whole climb hidden.
 * Over the cup it reads as steam and stays clear of the card.
 */
const SMOKE_BOTTOM_PERCENT = 26;
const SMOKE_WISPS: ReadonlyArray<Wisp> = [
  { id: 0, leftPercent: 72, widthVmin: 9, durationSeconds: 23, delaySeconds: 0, mirrored: false },
  { id: 1, leftPercent: 74, widthVmin: 12, durationSeconds: 31, delaySeconds: 7, mirrored: true },
  { id: 2, leftPercent: 70, widthVmin: 10, durationSeconds: 27, delaySeconds: 15, mirrored: false },
];

const SMOKE_ASPECT = 2.8;

// --- Dust ----------------------------------------------------------------

const DUST_COUNT = 24;
const DUST_MIN_SIZE_PX = 1;
const DUST_SIZE_JITTER_PX = 2;
const DUST_MIN_DURATION_SECONDS = 17;
const DUST_DURATION_JITTER_SECONDS = 15;
const DUST_MAX_DELAY_SECONDS = 18;
/** Dust only shows where the light is, so it's scattered across the shafts' run rather than the whole frame. */
const DUST_LEFT_PERCENT = 24;
const DUST_SPREAD_PERCENT = 46;
const DUST_TOP_PERCENT = 8;
const DUST_HEIGHT_PERCENT = 60;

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
        leftPercent: DUST_LEFT_PERCENT + Math.random() * DUST_SPREAD_PERCENT,
        topPercent: DUST_TOP_PERCENT + Math.random() * DUST_HEIGHT_PERCENT,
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
const FILM_GRAIN_OPACITY = 0.05;

/** The photo is bright around the window; the page's own text has to stay readable over it. */
const SCENE_VEIL_OPACITY = 0.42;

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
        @keyframes coldCaseShaftDrift {
          0%, 100% { background-position: 0 0; opacity: 0.7; }
          50% { background-position: 0 11px; opacity: 1; }
        }
        @keyframes coldCaseSmokeRise {
          0% { transform: translate(0, 0) scale(0.5); opacity: 0; }
          20% { opacity: 0.16; }
          70% { opacity: 0.09; }
          100% { transform: translate(5vw, -52vh) scale(1.9); opacity: 0; }
        }
        @keyframes coldCaseDustDrift {
          0% { transform: translate(0, 5vh); opacity: 0; }
          30% { opacity: 0.45; }
          70% { opacity: 0.3; }
          100% { transform: translate(2vw, -7vh); opacity: 0; }
        }
        @keyframes coldCaseGrain {
          0% { background-position: 0 0; }
          25% { background-position: -42px 22px; }
          50% { background-position: 31px -29px; }
          75% { background-position: -19px -11px; }
          100% { background-position: 0 0; }
        }
      `}</style>

      {/* The room. */}
      <div
        style={{
          position: "absolute",
          inset: 0,
          backgroundImage: `url(${officeSceneUrl})`,
          backgroundSize: "cover",
          backgroundPosition: "center",
        }}
      />

      {/* The window's shafts, breathing. */}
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

      {/* Dust turning in the light. */}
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

      {/* Smoke off the ashtray. */}
      {SMOKE_WISPS.map((wisp) => (
        <div
          key={wisp.id}
          style={{
            position: "absolute",
            left: `${wisp.leftPercent}%`,
            bottom: `${SMOKE_BOTTOM_PERCENT}%`,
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
                "radial-gradient(ellipse at center, var(--theme-ink-muted) 0%, transparent 62%)",
              animation: `coldCaseSmokeRise ${wisp.durationSeconds}s ease-in-out infinite`,
              animationDelay: `${wisp.delaySeconds}s`,
            }}
          />
        </div>
      ))}

      {/* Veil — keeps the room a backdrop rather than something the page's own text has to compete with. */}
      <div
        style={{
          position: "absolute",
          inset: 0,
          background: "var(--theme-background)",
          opacity: SCENE_VEIL_OPACITY,
        }}
      />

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
