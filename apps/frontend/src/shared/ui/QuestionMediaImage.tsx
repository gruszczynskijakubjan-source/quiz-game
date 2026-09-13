/**
 * Renders a classic-quiz question's optional image (Question.mediaUrl,
 * docs/06-data-model.md) — always fully visible, unlike guess-the-picture's
 * progressive PictureReveal, since here the image is just illustrating the
 * prompt rather than being the puzzle itself.
 */
export function QuestionMediaImage({ mediaUrl }: { readonly mediaUrl: string }): JSX.Element {
  return (
    <div
      style={{
        width: "100%",
        maxWidth: "22rem",
        aspectRatio: "4 / 3",
        borderRadius: "12px",
        overflow: "hidden",
        border: "1px solid var(--theme-ink-muted)",
        background: "var(--theme-surface)",
      }}
    >
      <img src={mediaUrl} alt="" style={{ width: "100%", height: "100%", objectFit: "cover" }} />
    </div>
  );
}
