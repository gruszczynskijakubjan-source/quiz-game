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
  readonly leftPercent: number;
  readonly topPercent: number;
  readonly angleDeg: number;
  readonly lengthVmax: number;
  readonly widthVmin: number;
  readonly opacity: number;
  readonly breatheSeconds: number;
  readonly delaySeconds: number;
}

/**
 * Laid along the shafts already in the photo — they leave the window's
 * top right around (33%, 14%) and fall to about (60%, 55%), which is a
 * little over 40°. Three at slightly different angles and widths, so the
 * overlay reads as those shafts shifting rather than as new hard-edged
 * ones.
 */
const LIGHT_BEAMS: ReadonlyArray<Beam> = [
  {
    id: 0,
    leftPercent: 31,
    topPercent: 11,
    angleDeg: 41,
    lengthVmax: 52,
    widthVmin: 9,
    opacity: 0.17,
    breatheSeconds: 19,
    delaySeconds: 0,
  },
  {
    id: 1,
    leftPercent: 34,
    topPercent: 9,
    angleDeg: 46,
    lengthVmax: 46,
    widthVmin: 6,
    opacity: 0.13,
    breatheSeconds: 27,
    delaySeconds: 6,
  },
  {
    id: 2,
    leftPercent: 28,
    topPercent: 15,
    angleDeg: 36,
    lengthVmax: 44,
    widthVmin: 5,
    opacity: 0.1,
    breatheSeconds: 23,
    delaySeconds: 12,
  },
];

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

/** The banker's lamp on the desk. */
const LAMP_GLOW_LEFT_PERCENT = 37;
const LAMP_GLOW_TOP_PERCENT = 62;
const LAMP_GLOW_SIZE_VMIN = 26;
const LAMP_GLOW_OPACITY = 0.2;
const LAMP_BREATHE_SECONDS = 11;

// --- Steam ---------------------------------------------------------------

interface Wisp {
  readonly id: number;
  readonly leftPercent: number;
  readonly widthVmin: number;
  readonly durationSeconds: number;
  readonly delaySeconds: number;
  readonly mirrored: boolean;
}

/**
 * At the desk's right end, past the cup — not the ashtray beside the
 * typewriter, which the photo puts at about 63%. The page's centred
 * content card covers roughly 29–71% of the width at a typical desktop
 * size, so anything rising from the ashtray spends its whole climb behind
 * it. This sits clear of the card's right edge at that size and still on
 * the lit part of the desk.
 */
const STEAM_BOTTOM_PERCENT = 27;
const STEAM_WISPS: ReadonlyArray<Wisp> = [
  { id: 0, leftPercent: 76, widthVmin: 8, durationSeconds: 21, delaySeconds: 0, mirrored: false },
  { id: 1, leftPercent: 78, widthVmin: 11, durationSeconds: 29, delaySeconds: 7, mirrored: true },
  { id: 2, leftPercent: 74, widthVmin: 9, durationSeconds: 25, delaySeconds: 14, mirrored: false },
];

const STEAM_ASPECT = 2.6;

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
          18% { opacity: 0.3; }
          65% { opacity: 0.16; }
          100% { transform: translate(4vw, -48vh) scale(1.8); opacity: 0; }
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
            left: `${beam.leftPercent}%`,
            top: `${beam.topPercent}%`,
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

      {/* Steam off the cup. */}
      {STEAM_WISPS.map((wisp) => (
        <div
          key={wisp.id}
          style={{
            position: "absolute",
            left: `${wisp.leftPercent}%`,
            bottom: `${STEAM_BOTTOM_PERCENT}%`,
            width: `${wisp.widthVmin}vmin`,
            height: `${wisp.widthVmin * STEAM_ASPECT}vmin`,
            transform: wisp.mirrored ? "scaleX(-1)" : undefined,
          }}
        >
          <div
            style={{
              position: "absolute",
              inset: 0,
              borderRadius: "50%",
              background:
                "radial-gradient(ellipse at center, var(--theme-ink) 0%, var(--theme-ink-muted) 40%, transparent 68%)",
              filter: "blur(4px)",
              animation: `coldCaseSteamRise ${wisp.durationSeconds}s ease-in-out infinite`,
              animationDelay: `${wisp.delaySeconds}s`,
            }}
          />
        </div>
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
