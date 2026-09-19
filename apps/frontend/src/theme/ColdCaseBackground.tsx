import { useMemo } from "react";

/**
 * A detective's-office backdrop for the Cold Case Files theme: venetian
 * blind shadows drifting across the room, a swaying overhead lamp,
 * cigarette smoke curling up through its light, dust hanging in the air,
 * and a vignette plus film grain over the lot. Rendered behind the whole
 * page, independent of whatever screen is showing. The same "custom
 * in-code theme" escape hatch MagicalEffectsOverlay.tsx uses for
 * Wizarding Academy: a flat Theme (colors/fonts/one animation id) can't
 * express a scene like this, so this theme gets one bolted on by id
 * (theme-provider.tsx) rather than widening the schema for every theme's
 * sake.
 *
 * Everything here moves slowly and eases rather than snapping — the
 * theme's own soundtrack is slow jazz, and the motion is pitched to sit
 * under it: the lamp takes 13s to swing back and forth, smoke takes half
 * a minute to cross the frame. The one exception is the film grain,
 * which jitters on `steps()` because real grain resamples every frame.
 */

// --- Blinds --------------------------------------------------------------

/** The gradient's *direction*, so this is 6° off straight-down — i.e. bars that lie almost horizontally, tilted like light coming through a window off to one side. */
const BLIND_TILT_DEG = 186;
const BLIND_GAP_PX = 17;
const BLIND_BAR_PX = 45;
const BLIND_DRIFT_SECONDS = 17;
/**
 * The blinds are drawn twice: dark bars for the shadow they throw across
 * the room, and warm bars filling the gaps *between* those for the light
 * that actually gets through. Dark-on-dark alone is invisible in a room
 * this dim — the lit streaks are what make the blinds read at all. The
 * light layer is masked back to the upper left so it looks thrown from a
 * window just off-frame rather than glowing out of nowhere.
 */
const BLIND_LIGHT_OPACITY = 0.14;
const BLIND_LIGHT_MASK =
  "radial-gradient(ellipse 85% 80% at 16% 4%, black 0%, black 25%, transparent 72%)";

// --- Lamp ----------------------------------------------------------------

const LAMP_SWAY_SECONDS = 13;
const LAMP_GLOW_OPACITY = 0.28;

// --- Smoke ---------------------------------------------------------------

interface Wisp {
  readonly id: number;
  readonly leftPercent: number;
  readonly widthVmin: number;
  readonly durationSeconds: number;
  readonly delaySeconds: number;
  readonly mirrored: boolean;
}

const SMOKE_WISPS: ReadonlyArray<Wisp> = [
  { id: 0, leftPercent: 12, widthVmin: 26, durationSeconds: 29, delaySeconds: 0, mirrored: false },
  { id: 1, leftPercent: 34, widthVmin: 34, durationSeconds: 37, delaySeconds: 9, mirrored: true },
  { id: 2, leftPercent: 63, widthVmin: 30, durationSeconds: 33, delaySeconds: 4, mirrored: false },
  { id: 3, leftPercent: 84, widthVmin: 38, durationSeconds: 41, delaySeconds: 15, mirrored: true },
];

const SMOKE_ASPECT = 1.6;

// --- Dust ----------------------------------------------------------------

const DUST_COUNT = 22;
const DUST_MIN_SIZE_PX = 1;
const DUST_SIZE_JITTER_PX = 2;
const DUST_MIN_DURATION_SECONDS = 19;
const DUST_DURATION_JITTER_SECONDS = 16;
const DUST_MAX_DELAY_SECONDS = 20;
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
        leftPercent: Math.random() * FULL_PERCENT,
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
const FILM_GRAIN_OPACITY = 0.06;

const SCENE_VEIL_OPACITY = 0.16;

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
        @keyframes coldCaseLampSway {
          0%, 100% { transform: rotate(-2.4deg); }
          50% { transform: rotate(2.4deg); }
        }
        @keyframes coldCaseBlindDrift {
          0%, 100% { background-position: 0 0; opacity: 0.62; }
          50% { background-position: 0 ${BLIND_GAP_PX}px; opacity: 0.8; }
        }
        @keyframes coldCaseSmokeRise {
          0% { transform: translate(0, 20vh) scale(0.65); opacity: 0; }
          22% { opacity: 0.24; }
          70% { opacity: 0.15; }
          100% { transform: translate(7vw, -38vh) scale(1.6); opacity: 0; }
        }
        @keyframes coldCaseDustDrift {
          0% { transform: translate(0, 6vh); opacity: 0; }
          30% { opacity: 0.55; }
          70% { opacity: 0.4; }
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

      {/* The overhead lamp, swinging on its flex — everything it lights swings with it. */}
      <div
        style={{
          position: "absolute",
          inset: 0,
          transformOrigin: "50% -25%",
          animation: `coldCaseLampSway ${LAMP_SWAY_SECONDS}s ease-in-out infinite`,
        }}
      >
        <div
          style={{
            position: "absolute",
            left: 0,
            right: 0,
            top: 0,
            bottom: 0,
            background:
              "radial-gradient(ellipse 55% 62% at 50% -6%, var(--theme-accent) 0%, transparent 70%)",
            opacity: LAMP_GLOW_OPACITY,
          }}
        />
      </div>

      {/* Venetian blind shadows thrown across the room from the window. */}
      <div
        style={{
          position: "absolute",
          inset: "-12%",
          backgroundImage: `repeating-linear-gradient(${BLIND_TILT_DEG}deg, transparent 0 ${BLIND_GAP_PX}px, var(--theme-background) ${BLIND_GAP_PX}px ${BLIND_BAR_PX}px)`,
          animation: `coldCaseBlindDrift ${BLIND_DRIFT_SECONDS}s ease-in-out infinite`,
        }}
      />

      {/* ...and the light that gets through between them, thrown from a window just off-frame. */}
      <div
        style={{
          position: "absolute",
          inset: "-12%",
          backgroundImage: `repeating-linear-gradient(${BLIND_TILT_DEG}deg, var(--theme-accent) 0 ${BLIND_GAP_PX}px, transparent ${BLIND_GAP_PX}px ${BLIND_BAR_PX}px)`,
          opacity: BLIND_LIGHT_OPACITY,
          WebkitMaskImage: BLIND_LIGHT_MASK,
          maskImage: BLIND_LIGHT_MASK,
          animation: `coldCaseBlindDrift ${BLIND_DRIFT_SECONDS}s ease-in-out infinite`,
        }}
      />

      {/* Cigarette smoke curling up through the light. */}
      {SMOKE_WISPS.map((wisp) => (
        <div
          key={wisp.id}
          style={{
            position: "absolute",
            left: `${wisp.leftPercent}%`,
            bottom: 0,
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
                "radial-gradient(ellipse at center, var(--theme-ink-muted) 0%, transparent 68%)",
              animation: `coldCaseSmokeRise ${wisp.durationSeconds}s ease-in-out infinite`,
              animationDelay: `${wisp.delaySeconds}s`,
            }}
          />
        </div>
      ))}

      {/* Dust hanging in the beam. */}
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

      {/* Vignette — the corners of the room the lamp never reaches. */}
      <div
        style={{
          position: "absolute",
          inset: 0,
          background:
            "radial-gradient(ellipse 75% 70% at 50% 38%, transparent 30%, var(--theme-background) 100%)",
        }}
      />

      {/* Veil — keeps the scene a backdrop rather than something the page's own text has to compete with. */}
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
