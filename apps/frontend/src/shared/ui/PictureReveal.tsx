const MAX_BLUR_PX = 28;
const MAX_PERCENT = 100;
const MIN_OPACITY = 0.55;

/**
 * Renders the "guess-the-picture" image at its current reveal progress
 * (docs/04-game-modes-catalog.md) — a blur that eases to zero as
 * revealPercent approaches 100, so the picture comes into focus
 * gradually rather than popping in all at once. A true per-pixel mask
 * would need canvas work this project doesn't have infrastructure for
 * yet; the blur reads the same to players (progressively less of the
 * image is legible) while staying a plain CSS filter.
 */
export function PictureReveal({
  imageUrl,
  revealPercent,
}: {
  readonly imageUrl: string;
  readonly revealPercent: number;
}): JSX.Element {
  const clampedPercent = Math.min(MAX_PERCENT, Math.max(0, revealPercent));
  const blurPx = MAX_BLUR_PX * (1 - clampedPercent / MAX_PERCENT);
  const opacity = MIN_OPACITY + (1 - MIN_OPACITY) * (clampedPercent / MAX_PERCENT);

  return (
    <div
      style={{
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
          filter: `blur(${blurPx}px)`,
          opacity,
          transition: "filter 0.4s ease-out, opacity 0.4s ease-out",
        }}
      />
    </div>
  );
}
