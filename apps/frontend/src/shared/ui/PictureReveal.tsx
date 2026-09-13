import { useMemo } from "react";
import type { RevealStyle } from "@quiz-game/contracts";
import { seededShuffle } from "./seeded-shuffle.js";

const MAX_PERCENT = 100;

const MAX_BLUR_PX = 28;
const MIN_OPACITY = 0.55;

const MOSAIC_COLUMNS = 10;
const MOSAIC_ROWS = 7;
const MOSAIC_TILE_COUNT = MOSAIC_COLUMNS * MOSAIC_ROWS;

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
}: {
  readonly imageUrl: string;
  readonly revealPercent: number;
  readonly revealStyle?: RevealStyle;
  /** Keeps the "mosaic" tile order stable across re-renders and identical for every client watching the same question — pass the questionId. */
  readonly revealSeed?: string;
}): JSX.Element {
  const clampedPercent = Math.min(MAX_PERCENT, Math.max(0, revealPercent));

  return (
    <div
      style={{
        position: "relative",
        width: "100%",
        maxWidth: "26rem",
        aspectRatio: "4 / 3",
        borderRadius: "12px",
        overflow: "hidden",
        border: "1px solid var(--theme-ink-muted)",
        background: "var(--theme-surface)",
      }}
    >
      <img
        src={imageUrl}
        alt=""
        style={{
          width: "100%",
          height: "100%",
          objectFit: "cover",
          ...(revealStyle === "blur" ? blurStyle(clampedPercent) : {}),
        }}
      />
      {revealStyle === "mosaic" && (
        <MosaicOverlay revealPercent={clampedPercent} seed={revealSeed ?? imageUrl} />
      )}
    </div>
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
}: {
  readonly revealPercent: number;
  readonly seed: string;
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
      {Array.from({ length: MOSAIC_TILE_COUNT }, (_unused, tileIndex) => (
        <div
          key={tileIndex}
          style={{
            background: "var(--theme-surface)",
            opacity: revealedTileIndices.has(tileIndex) ? 0 : 1,
            transition: "opacity 0.25s ease-out",
          }}
        />
      ))}
    </div>
  );
}
