import { useMemo } from "react";
import { motion } from "framer-motion";
import { WIZARDING_ACADEMY_THEME_ID, type RevealStyle } from "@quiz-game/contracts";
import { useActiveTheme } from "../../theme/theme-provider.js";
import { seededShuffle } from "./seeded-shuffle.js";
import { pictureSources } from "./picture-sources.js";

const MAX_PERCENT = 100;

const MAX_BLUR_PX = 28;
const MIN_OPACITY = 0.55;

const MOSAIC_COLUMNS = 10;
const MOSAIC_ROWS = 7;
const MOSAIC_TILE_COUNT = MOSAIC_COLUMNS * MOSAIC_ROWS;

const MAGIC_HAZE_MAX_OPACITY = 0.4;
const MAGIC_HAZE_PULSE_SCALE = 1.06;
const MAGIC_HAZE_PULSE_DURATION_SECONDS = 2.2;
const MAGIC_TILE_POP_SCALE = 1.18;
const MAGIC_TILE_GLOW_DURATION_SECONDS = 0.55;

const DEFAULT_MAX_WIDTH = "26rem";
const FULLSCREEN_MAX_WIDTH = "48rem";
const FULLSCREEN_MAX_HEIGHT = "75vh";

/**
 * Renders the "guess-the-picture" image at its current reveal progress
 * (docs/04-game-modes-catalog.md), in either configured style:
 * - "blur": a blur that eases to zero as revealPercent approaches 100, so
 *   the whole picture comes into focus gradually.
 * - "mosaic": the image starts fully hidden behind a grid of opaque
 *   tiles, and random tiles turn transparent one at a time until the
 *   whole grid is uncovered — closer to a literal "piece by piece"
 *   reveal than blur's single easing. The reveal order is a seeded
 *   shuffle (seeded-shuffle.ts) rather than a real per-pixel mask, since
 *   that would need canvas work this project doesn't have infrastructure
 *   for yet, but it reads the same to players.
 */
export function PictureReveal({
  imageUrl,
  revealPercent,
  revealStyle = "blur",
  revealSeed,
  fullscreen = false,
}: {
  readonly imageUrl: string;
  readonly revealPercent: number;
  readonly revealStyle?: RevealStyle;
  /** Keeps the "mosaic" tile order stable across re-renders and identical for every client watching the same question — pass the questionId. */
  readonly revealSeed?: string;
  /** Renders larger, for the moderator's "fullscreen for players" toggle (FullscreenPictureOverlay.tsx) — same reveal mechanics, just more screen real estate. */
  readonly fullscreen?: boolean;
}): JSX.Element {
  const clampedPercent = Math.min(MAX_PERCENT, Math.max(0, revealPercent));
  const theme = useActiveTheme();
  const isMagical = theme.id === WIZARDING_ACADEMY_THEME_ID;

  return (
    <div
      style={{
        position: "relative",
        width: "100%",
        maxWidth: fullscreen ? FULLSCREEN_MAX_WIDTH : DEFAULT_MAX_WIDTH,
        maxHeight: fullscreen ? FULLSCREEN_MAX_HEIGHT : undefined,
        aspectRatio: "4 / 3",
        borderRadius: "12px",
        overflow: "hidden",
        border: "1px solid var(--theme-ink-muted)",
        background: "var(--theme-surface)",
      }}
    >
      <img
        {...pictureSources(imageUrl, fullscreen ? FULLSCREEN_MAX_WIDTH : DEFAULT_MAX_WIDTH)}
        alt=""
        decoding="async"
        style={{
          width: "100%",
          height: "100%",
          objectFit: "cover",
          transition: "filter 0.4s ease-out, opacity 0.4s ease-out",
          ...(revealStyle === "blur" ? blurStyle(clampedPercent) : {}),
        }}
      />
      {revealStyle === "blur" && isMagical && <MagicRevealHaze revealPercent={clampedPercent} />}
      {revealStyle === "mosaic" && (
        <MosaicOverlay
          revealPercent={clampedPercent}
          seed={revealSeed ?? imageUrl}
          isMagical={isMagical}
        />
      )}
    </div>
  );
}

/**
 * The Wizarding Academy theme's take on the "blur" reveal — a slowly
 * pulsing golden haze layered over the image, fading out in step with the
 * blur itself so the picture seems to burn through a magical mist rather
 * than simply come into focus.
 */
function MagicRevealHaze({ revealPercent }: { readonly revealPercent: number }): JSX.Element {
  const hazeOpacity = MAGIC_HAZE_MAX_OPACITY * (1 - revealPercent / MAX_PERCENT);

  return (
    <motion.div
      aria-hidden="true"
      animate={{ scale: [1, MAGIC_HAZE_PULSE_SCALE, 1] }}
      transition={{ duration: MAGIC_HAZE_PULSE_DURATION_SECONDS, repeat: Infinity }}
      style={{
        position: "absolute",
        inset: 0,
        opacity: hazeOpacity,
        background: "radial-gradient(circle, var(--theme-accent) 0%, transparent 70%)",
        transition: "opacity 0.4s ease-out",
        pointerEvents: "none",
      }}
    />
  );
}

function blurStyle(clampedPercent: number): { filter: string; opacity: number } {
  const blurPx = MAX_BLUR_PX * (1 - clampedPercent / MAX_PERCENT);
  const opacity = MIN_OPACITY + (1 - MIN_OPACITY) * (clampedPercent / MAX_PERCENT);

  return { filter: `blur(${blurPx}px)`, opacity };
}

function MosaicOverlay({
  revealPercent,
  seed,
  isMagical,
}: {
  readonly revealPercent: number;
  readonly seed: string;
  readonly isMagical: boolean;
}): JSX.Element {
  const tileRevealOrder = useMemo(() => seededShuffle(seed, MOSAIC_TILE_COUNT), [seed]);
  const revealedTileCount = Math.round((revealPercent / MAX_PERCENT) * MOSAIC_TILE_COUNT);
  const revealedTileIndices = useMemo(
    () => new Set(tileRevealOrder.slice(0, revealedTileCount)),
    [tileRevealOrder, revealedTileCount],
  );

  return (
    <div
      style={{
        position: "absolute",
        inset: 0,
        display: "grid",
        gridTemplateColumns: `repeat(${MOSAIC_COLUMNS}, 1fr)`,
        gridTemplateRows: `repeat(${MOSAIC_ROWS}, 1fr)`,
      }}
    >
      {Array.from({ length: MOSAIC_TILE_COUNT }, (_unused, tileIndex) =>
        isMagical ? (
          <MagicMosaicTile key={tileIndex} isRevealed={revealedTileIndices.has(tileIndex)} />
        ) : (
          <div
            key={tileIndex}
            style={{
              background: "var(--theme-surface)",
              opacity: revealedTileIndices.has(tileIndex) ? 0 : 1,
              transition: "opacity 0.25s ease-out",
            }}
          />
        ),
      )}
    </div>
  );
}

/**
 * The magic theme's mosaic tile: instead of a plain opacity fade, a
 * revealed tile pops outward through a golden glow before vanishing — a
 * tiny "puff of magic" per tile rather than a mechanical wipe.
 */
function MagicMosaicTile({ isRevealed }: { readonly isRevealed: boolean }): JSX.Element {
  return (
    <motion.div
      animate={{
        opacity: isRevealed ? 0 : 1,
        scale: isRevealed ? MAGIC_TILE_POP_SCALE : 1,
        boxShadow: isRevealed
          ? "0 0 12px 4px var(--theme-accent)"
          : "0 0 0px 0px var(--theme-accent)",
      }}
      transition={{ duration: MAGIC_TILE_GLOW_DURATION_SECONDS, ease: "easeOut" }}
      style={{ background: "var(--theme-surface)" }}
    />
  );
}
