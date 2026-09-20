import { useMemo } from "react";
import officeSceneUrl from "./scenes/cold-case-office.jpg";

/**
 * A detective's-office backdrop for the Cold Case Files theme. The room
 * itself is a still image (scenes/cold-case-office.jpg); everything this
 * component adds is motion, registered to that photo's own composition —
 * the window's shafts breathing down its upper left, its desk lamp
 * pulsing, dust turning in the light between them, and steam climbing off
 * the cup at the desk's right. Rendered behind the whole page,
 * independent of whatever screen is showing.
 *
 * Drawing the room in CSS was the obvious first attempt and it looked
 * terrible: repeating-gradient "blinds" and striped "shafts" read as
 * banding, never as light. A photograph carries the detail; CSS only has
 * to carry the life — so the shafts here are single soft-edged beams
 * (a gradient that fades at both long edges, blurred) rather than
 * repeating bands, which is what stops them banding again. The same
 * "custom in-code theme" escape hatch MagicalEffectsOverlay.tsx uses for
 * Wizarding Academy: a flat Theme (colors/fonts/one animation id) can't
 * express a scene like this, so this theme gets one bolted on by id
 * (theme-provider.tsx) rather than widening the schema for every theme.
 *
 * Everything moves slowly and eases rather than snapping — the theme's
 * soundtrack is slow jazz and the motion is pitched to sit under it,
 * steam taking half a minute to climb the frame. The one exception is the
 * film grain, which jitters on `steps()` because real stock resamples
 * every frame.
 *
 * Positions are percentages against the photo, whose aspect is close
 * enough to a typical viewport that `cover` barely crops it, so the
 * overlays stay registered to the furniture underneath.
 */

// --- Light shafts --------------------------------------------------------

interface Beam {
  readonly id: number;
  /** Where the beam's centreline leaves the blinds, as a share of the viewport. */
  readonly anchorLeftPercent: number;
  readonly anchorTopPercent: number;
  readonly angleDeg: number;
  readonly lengthVmax: number;
  readonly widthVmin: number;
  readonly opacity: number;
  readonly breatheSeconds: number;
  readonly delaySeconds: number;
}

/**
 * Measured off the photo (1372x784): the blinds fill roughly x 17–34%,
 * and the rays fall away from them at about 47° — steeper than it looks
 * by eye — dying out near (60%, 60%).
 *
 * The anchors sit *on* the blinds rather than off their right edge, which
 * is both where the photo's rays start and the only way these are seen at
 * all: the page's centred content card covers from about 30% of the
 * width, so a beam anchored past that spends its whole run behind it.
 * Three at a slight spread, so the overlay reads as those rays shifting
 * rather than as new hard-edged ones.
 */
const LIGHT_BEAMS: ReadonlyArray<Beam> = [
  {
    id: 0,
    anchorLeftPercent: 26,
    anchorTopPercent: 20,
    angleDeg: 47,
    lengthVmax: 56,
    widthVmin: 10,
    opacity: 0.17,
    breatheSeconds: 19,
    delaySeconds: 0,
  },
  {
    id: 1,
    anchorLeftPercent: 30,
    anchorTopPercent: 15,
    angleDeg: 43,
    lengthVmax: 50,
    widthVmin: 6,
    opacity: 0.13,
    breatheSeconds: 27,
    delaySeconds: 6,
  },
  {
    id: 2,
    anchorLeftPercent: 22,
    anchorTopPercent: 26,
    angleDeg: 52,
    lengthVmax: 46,
    widthVmin: 5,
    opacity: 0.1,
    breatheSeconds: 23,
    delaySeconds: 12,
  },
];

/**
 * A beam pivots about its left edge's vertical centre, so its box has to
 * start half its own width above the anchor for the centreline to leave
 * the blinds at the measured point. `vmin` equals `vh` on any viewport
 * wider than it is tall, which is what lets a vmin width be subtracted
 * from a percentage-of-height offset.
 */
const BEAM_CENTRE_DIVISOR = 2;

function beamTopPercent(beam: Beam): number {
  return beam.anchorTopPercent - beam.widthVmin / BEAM_CENTRE_DIVISOR;
}

/** Fades each beam out along its length, so it dies in the middle of the room the way the photo's do instead of running onto the unlit furniture in the far corner. */
const BEAM_MASK =
  "linear-gradient(90deg, rgba(0,0,0,0.95) 0%, rgba(0,0,0,0.55) 32%, rgba(0,0,0,0.15) 58%, transparent 78%)";

// --- Practical lights ----------------------------------------------------

/** The window, upper left. */
const WINDOW_GLOW_LEFT_PERCENT = 26;
const WINDOW_GLOW_TOP_PERCENT = 36;
const WINDOW_GLOW_SIZE_VMIN = 58;
const WINDOW_GLOW_OPACITY = 0.17;
const WINDOW_BREATHE_SECONDS = 21;

/** The banker's lamp on the desk — its shade sits at about (37.5%, 53%) in the photo. */
const LAMP_GLOW_LEFT_PERCENT = 37;
const LAMP_GLOW_TOP_PERCENT = 55;
const LAMP_GLOW_SIZE_VMIN = 26;
const LAMP_GLOW_OPACITY = 0.2;
const LAMP_BREATHE_SECONDS = 11;

// --- Steam ---------------------------------------------------------------

interface PlumeSource {
  readonly id: string;
  readonly leftPercent: number;
  readonly bottomPercent: number;
  readonly puffVmin: number;
  readonly riseSeconds: number;
  readonly peakOpacity: number;
  readonly riseKeyframes: string;
}

/**
 * Two sources, measured off the photo: the cup's rim at about (69%, 68%)
 * and the cigarette in the ashtray by the typewriter at (63.5%, 69.5%),
 * where the photo already has a drawn plume for this to continue.
 *
 * Each is a *stream* of small soft puffs rather than a few big wisps.
 * That's what makes it read as continuous: the puffs share one duration
 * and their delays are spread evenly across it, so one is always leaving
 * the source while another is fading out at the top, instead of the whole
 * plume swelling and vanishing on its own cycle. Each puff is also
 * anchored by its own bottom edge, so it leaves the cup rather than
 * hanging above it — a tall box with a centred gradient put the visible
 * smoke half its own height too high.
 */
const PLUME_SOURCES: ReadonlyArray<PlumeSource> = [
  {
    id: "cup",
    leftPercent: 69,
    bottomPercent: 31,
    puffVmin: 6,
    riseSeconds: 14,
    peakOpacity: 0.15,
    riseKeyframes: "coldCaseSteamRise",
  },
  {
    id: "cigarette",
    leftPercent: 63.5,
    bottomPercent: 30,
    puffVmin: 4,
    riseSeconds: 18,
    peakOpacity: 0.12,
    riseKeyframes: "coldCaseCigaretteRise",
  },
];

const PUFFS_PER_PLUME = 6;

// --- Dust ----------------------------------------------------------------

const DUST_COUNT = 30;
const DUST_MIN_SIZE_PX = 1;
const DUST_SIZE_JITTER_PX = 3;
const DUST_MIN_DURATION_SECONDS = 15;
const DUST_DURATION_JITTER_SECONDS = 14;
const DUST_MAX_DELAY_SECONDS = 16;
/**
 * Scattered down the corridor the beams travel, since dust is only
 * visible where light catches it — and biased to the window end of that
 * corridor, because the far end runs behind the page's centred content
 * card where none of it would be seen.
 */
const DUST_LEFT_PERCENT = 22;
const DUST_SPREAD_PERCENT = 30;
const DUST_TOP_PERCENT = 10;
const DUST_HEIGHT_PERCENT = 52;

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

/**
 * Sits under the overlays, not over them: dimming the photo for
 * readability is fine, but dimming the light and steam on top of it just
 * buries the motion this component exists for.
 */
const SCENE_VEIL_OPACITY = 0.36;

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
        @keyframes coldCaseBeamBreathe {
          0%, 100% { opacity: 0.45; transform: translateY(0); }
          50% { opacity: 1; transform: translateY(0.8vmin); }
        }
        @keyframes coldCaseGlowBreathe {
          0%, 100% { opacity: 0.62; }
          50% { opacity: 1; }
        }
        @keyframes coldCaseSteamRise {
          0% { transform: translate(0, 0) scale(0.45); opacity: 0; }
          14% { opacity: 1; }
          70% { opacity: 0.5; }
          100% { transform: translate(1.8vw, -28vh) scale(2.3); opacity: 0; }
        }
        @keyframes coldCaseCigaretteRise {
          0% { transform: translate(0, 0) scale(0.35); opacity: 0; }
          10% { opacity: 1; }
          35% { transform: translate(0.7vw, -10vh) scale(0.9); opacity: 0.85; }
          65% { transform: translate(-0.4vw, -20vh) scale(1.5); opacity: 0.45; }
          100% { transform: translate(1.1vw, -31vh) scale(2.5); opacity: 0; }
        }
        @keyframes coldCaseDustDrift {
          0% { transform: translate(0, 5vh); opacity: 0; }
          25% { opacity: 0.85; }
          60% { opacity: 0.5; }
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

      {/* Veil — dims the photo for the page's text, without touching the light above it. */}
      <div
        style={{
          position: "absolute",
          inset: 0,
          background: "var(--theme-background)",
          opacity: SCENE_VEIL_OPACITY,
        }}
      />

      {/* The window, brightening and dimming as the light outside shifts. */}
      <div
        style={{
          position: "absolute",
          left: `${WINDOW_GLOW_LEFT_PERCENT}%`,
          top: `${WINDOW_GLOW_TOP_PERCENT}%`,
          width: `${WINDOW_GLOW_SIZE_VMIN}vmin`,
          height: `${WINDOW_GLOW_SIZE_VMIN}vmin`,
          transform: "translate(-50%, -50%)",
          background: "radial-gradient(ellipse at center, var(--theme-accent) 0%, transparent 62%)",
          opacity: WINDOW_GLOW_OPACITY,
          animation: `coldCaseGlowBreathe ${WINDOW_BREATHE_SECONDS}s ease-in-out infinite`,
        }}
      />

      {/* The desk lamp. */}
      <div
        style={{
          position: "absolute",
          left: `${LAMP_GLOW_LEFT_PERCENT}%`,
          top: `${LAMP_GLOW_TOP_PERCENT}%`,
          width: `${LAMP_GLOW_SIZE_VMIN}vmin`,
          height: `${LAMP_GLOW_SIZE_VMIN}vmin`,
          transform: "translate(-50%, -50%)",
          background: "radial-gradient(ellipse at center, var(--theme-accent) 0%, transparent 60%)",
          opacity: LAMP_GLOW_OPACITY,
          animation: `coldCaseGlowBreathe ${LAMP_BREATHE_SECONDS}s ease-in-out infinite`,
        }}
      />

      {/*
        The shafts. Outer element holds the placement and rotation, inner
        one the beam and its animation — animating transform on the outer
        would overwrite the rotation that aims it.
      */}
      {LIGHT_BEAMS.map((beam) => (
        <div
          key={beam.id}
          style={{
            position: "absolute",
            left: `${beam.anchorLeftPercent}%`,
            top: `${beamTopPercent(beam)}%`,
            width: `${beam.lengthVmax}vmax`,
            height: `${beam.widthVmin}vmin`,
            transformOrigin: "0% 50%",
            transform: `rotate(${beam.angleDeg}deg)`,
            opacity: beam.opacity,
            WebkitMaskImage: BEAM_MASK,
            maskImage: BEAM_MASK,
          }}
        >
          <div
            style={{
              width: "100%",
              height: "100%",
              background:
                "linear-gradient(180deg, transparent 0%, var(--theme-accent) 50%, transparent 100%)",
              filter: "blur(5px)",
              animation: `coldCaseBeamBreathe ${beam.breatheSeconds}s ease-in-out infinite`,
              animationDelay: `${beam.delaySeconds}s`,
            }}
          />
        </div>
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
            boxShadow: "0 0 3px 1px var(--theme-accent)",
            animation: `coldCaseDustDrift ${mote.durationSeconds}s ease-in-out infinite`,
            animationDelay: `${mote.delaySeconds}s`,
          }}
        />
      ))}

      {/*
        Steam off the cup and the cigarette smouldering in the ashtray.
        The outer element pins each puff to its source and carries the
        source's own strength; the inner one does the rising, so nesting
        multiplies the two and the shared keyframes can run 0..1 for both.
      */}
      {PLUME_SOURCES.flatMap((source) =>
        Array.from({ length: PUFFS_PER_PLUME }, (_unused, index) => (
          <div
            key={`${source.id}-${index}`}
            style={{
              position: "absolute",
              left: `${source.leftPercent}%`,
              bottom: `${source.bottomPercent}%`,
              width: `${source.puffVmin}vmin`,
              height: `${source.puffVmin}vmin`,
              transform: "translateX(-50%)",
              opacity: source.peakOpacity,
            }}
          >
            <div
              style={{
                width: "100%",
                height: "100%",
                borderRadius: "50%",
                background:
                  "radial-gradient(circle at 50% 60%, var(--theme-ink-muted) 0%, transparent 62%)",
                filter: "blur(3px)",
                animation: `${source.riseKeyframes} ${source.riseSeconds}s linear infinite`,
                animationDelay: `${-(index * source.riseSeconds) / PUFFS_PER_PLUME}s`,
              }}
            />
          </div>
        )),
      )}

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
