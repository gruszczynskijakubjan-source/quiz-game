import { useMemo } from "react";

/**
 * An illuminated-manuscript backdrop for the Chronicle theme: the page
 * itself is aged parchment — fibre grain, uneven tanning, foxing stains
 * near the edges — lit by a torch guttering just off-frame, with a
 * geometric border inked around the margins and dust turning slowly over
 * the surface. Rendered behind the whole page, independent of whatever
 * screen is showing.
 *
 * Chronicle is the one *light* theme, so this can't borrow the approach
 * the other scenes take. A dark photographic room would fight parchment
 * and dark-brown ink; what suits them is making the page itself the
 * scene. Everything here is therefore drawn rather than photographed,
 * and every layer is a low-opacity wash over the theme's own background
 * rather than anything that covers it — the page's text sits directly on
 * this, with no card behind it in places, so the whole scene stays under
 * about a tenth opacity.
 *
 * The torch is the one thing that moves quickly, and it moves
 * irregularly: a flame's brightness doesn't ease in and out on a sine, it
 * gutters. The keyframes below are deliberately unevenly spaced for that,
 * and the theme's own buzz-in preset is already `torchFlicker`, so the
 * room and the controls flicker off the same idea.
 */

// --- Parchment -----------------------------------------------------------

/**
 * Anisotropic fractal noise — a low horizontal frequency against a high
 * vertical one — which reads as the long fibres in a sheet of vellum
 * rather than as even film grain.
 */
const PARCHMENT_FIBRE_IMAGE =
  "url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='220' height='220'%3E%3Cfilter id='p'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.035 0.5' numOctaves='4'/%3E%3C/filter%3E%3Crect width='220' height='220' filter='url(%23p)'/%3E%3C/svg%3E\")";
const PARCHMENT_FIBRE_OPACITY = 0.09;

/** Uneven tanning: broad, very faint washes so the sheet is never one flat colour. */
const PARCHMENT_TANNING =
  "radial-gradient(ellipse 45% 38% at 18% 22%, var(--theme-ink-muted) 0%, transparent 70%), " +
  "radial-gradient(ellipse 52% 44% at 82% 68%, var(--theme-ink-muted) 0%, transparent 72%), " +
  "radial-gradient(ellipse 38% 30% at 62% 12%, var(--theme-ink-muted) 0%, transparent 68%)";
const PARCHMENT_TANNING_OPACITY = 0.07;

interface Stain {
  readonly id: number;
  readonly leftPercent: number;
  readonly topPercent: number;
  readonly widthVmin: number;
  readonly heightVmin: number;
  readonly opacity: number;
}

/** Foxing — the rust-coloured blooms old paper develops, heaviest where it was handled and where damp crept in at the margins. */
const FOXING_STAINS: ReadonlyArray<Stain> = [
  { id: 0, leftPercent: 6, topPercent: 14, widthVmin: 16, heightVmin: 11, opacity: 0.07 },
  { id: 1, leftPercent: 88, topPercent: 26, widthVmin: 12, heightVmin: 15, opacity: 0.06 },
  { id: 2, leftPercent: 13, topPercent: 74, widthVmin: 19, heightVmin: 12, opacity: 0.05 },
  { id: 3, leftPercent: 79, topPercent: 82, widthVmin: 14, heightVmin: 10, opacity: 0.06 },
  { id: 4, leftPercent: 46, topPercent: 92, widthVmin: 22, heightVmin: 9, opacity: 0.04 },
  { id: 5, leftPercent: 34, topPercent: 4, widthVmin: 13, heightVmin: 8, opacity: 0.05 },
];

// --- Torchlight ----------------------------------------------------------

const TORCH_FLICKER_SECONDS = 7;
/**
 * The torch is drawn as the *shadow* it fails to reach rather than as a
 * glow: clear at the left edge where the flame is, darkening with
 * distance from it. On a light theme a glow can't work — painting
 * `--theme-accent` over parchment just puts a wine-coloured stain on the
 * page, and there's no headroom above a cream background to lighten into
 * either. Flickering the shadow's strength gets the same reading the
 * right way round: the page dims when the flame gutters and clears when
 * it flares.
 */
const TORCH_SHADOW =
  "radial-gradient(ellipse 88% 92% at 0% 34%, transparent 0%, transparent 26%, var(--theme-ink-muted) 98%)";
const TORCH_SHADOW_OPACITY = 0.32;

// --- Illuminated border --------------------------------------------------

/**
 * An interlocking-circle lattice, the plainest of the geometric borders
 * scribes ruled down a margin. Drawn as a mask rather than a coloured
 * image so the ornament takes `--theme-accent` and recolours with the
 * theme — a data URI can't read a CSS variable.
 */
const BORDER_LATTICE_MASK =
  "url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='64' height='64'%3E%3Cg fill='none' stroke='black' stroke-width='1.6'%3E%3Ccircle cx='0' cy='32' r='17'/%3E%3Ccircle cx='64' cy='32' r='17'/%3E%3Ccircle cx='32' cy='0' r='17'/%3E%3Ccircle cx='32' cy='64' r='17'/%3E%3Ccircle cx='32' cy='32' r='17'/%3E%3C/g%3E%3C/svg%3E\")";
const BORDER_TILE_PX = 64;
/** Keeps the lattice to the margins: opaque at the edges, clear across the middle where the page's own text runs. */
const BORDER_MARGIN_MASK =
  "radial-gradient(ellipse 78% 72% at 50% 50%, transparent 52%, black 88%)";
const BORDER_OPACITY = 0.1;

// --- Dust ----------------------------------------------------------------

const DUST_COUNT = 16;
const DUST_MIN_SIZE_PX = 1;
const DUST_SIZE_JITTER_PX = 2;
const DUST_MIN_DURATION_SECONDS = 22;
const DUST_DURATION_JITTER_SECONDS = 18;
const DUST_MAX_DELAY_SECONDS = 24;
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

export function ChronicleBackground(): JSX.Element {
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
        @keyframes chronicleTorchGutter {
          0% { opacity: 1; }
          8% { opacity: 0.78; }
          15% { opacity: 1; }
          23% { opacity: 0.72; }
          31% { opacity: 0.95; }
          44% { opacity: 0.68; }
          52% { opacity: 1; }
          63% { opacity: 0.75; }
          71% { opacity: 0.98; }
          84% { opacity: 0.7; }
          92% { opacity: 0.96; }
          100% { opacity: 1; }
        }
        @keyframes chronicleDustDrift {
          0% { transform: translate(0, 4vh); opacity: 0; }
          30% { opacity: 0.4; }
          70% { opacity: 0.28; }
          100% { transform: translate(-2vw, -6vh); opacity: 0; }
        }
      `}</style>

      {/* Uneven tanning across the sheet. */}
      <div
        style={{
          position: "absolute",
          inset: 0,
          backgroundImage: PARCHMENT_TANNING,
          opacity: PARCHMENT_TANNING_OPACITY,
        }}
      />

      {/* Foxing blooms. */}
      {FOXING_STAINS.map((stain) => (
        <div
          key={stain.id}
          style={{
            position: "absolute",
            left: `${stain.leftPercent}%`,
            top: `${stain.topPercent}%`,
            width: `${stain.widthVmin}vmin`,
            height: `${stain.heightVmin}vmin`,
            transform: "translate(-50%, -50%)",
            borderRadius: "50%",
            background:
              "radial-gradient(ellipse at 45% 55%, var(--theme-ink-muted) 0%, transparent 65%)",
            opacity: stain.opacity,
            filter: "blur(6px)",
          }}
        />
      ))}

      {/* The fibres in the vellum. */}
      <div
        style={{
          position: "absolute",
          inset: 0,
          backgroundImage: PARCHMENT_FIBRE_IMAGE,
          backgroundRepeat: "repeat",
          opacity: PARCHMENT_FIBRE_OPACITY,
          mixBlendMode: "multiply",
        }}
      />

      {/* A torch guttering just off the left edge — see TORCH_SHADOW. */}
      <div
        style={{
          position: "absolute",
          inset: 0,
          background: TORCH_SHADOW,
          opacity: TORCH_SHADOW_OPACITY,
          animation: `chronicleTorchGutter ${TORCH_FLICKER_SECONDS}s ease-in-out infinite`,
        }}
      />

      {/* The border ruled down the margins. */}
      <div
        style={{
          position: "absolute",
          inset: 0,
          opacity: BORDER_OPACITY,
          WebkitMaskImage: BORDER_MARGIN_MASK,
          maskImage: BORDER_MARGIN_MASK,
        }}
      >
        <div
          style={{
            position: "absolute",
            inset: 0,
            background: "var(--theme-accent)",
            WebkitMaskImage: BORDER_LATTICE_MASK,
            maskImage: BORDER_LATTICE_MASK,
            WebkitMaskSize: `${BORDER_TILE_PX}px ${BORDER_TILE_PX}px`,
            maskSize: `${BORDER_TILE_PX}px ${BORDER_TILE_PX}px`,
            WebkitMaskRepeat: "repeat",
            maskRepeat: "repeat",
          }}
        />
      </div>

      {/* Dust turning over the page. */}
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
            background: "var(--theme-ink-muted)",
            animation: `chronicleDustDrift ${mote.durationSeconds}s ease-in-out infinite`,
            animationDelay: `${mote.delaySeconds}s`,
          }}
        />
      ))}

      {/*
        The page darkening toward its edges, the way a sheet does where
        it's been thumbed and shelved. Light, because the torch layer
        above already carries most of the falloff — stacking two heavy
        darkenings just muddies the parchment.
      */}
      <div
        style={{
          position: "absolute",
          inset: 0,
          background:
            "radial-gradient(ellipse 72% 68% at 50% 44%, transparent 45%, var(--theme-ink-muted) 118%)",
          opacity: 0.12,
        }}
      />
    </div>
  );
}
