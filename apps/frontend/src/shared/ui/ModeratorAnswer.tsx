import { useGameSessionStore } from "../stores/game-session-store.js";
import { useTranslation } from "../../i18n/i18n-context.js";
import { thumbnailSource } from "./picture-sources.js";

/**
 * The answer to the question on screen, for the moderator to judge
 * against. Only the moderator's socket is ever sent it, so for anyone
 * else there is nothing to render; it also checks the question id so an
 * answer never lingers onto the next question before that one's arrives.
 */
export function ModeratorAnswer({
  questionId,
  imageUrl,
}: {
  readonly questionId: string;
  /** For a picture round: the whole picture, unblurred, beside the answer. */
  readonly imageUrl?: string;
}): JSX.Element | null {
  const moderatorAnswer = useGameSessionStore((state) => state.moderatorAnswer);
  const { t } = useTranslation();

  if (moderatorAnswer === null || moderatorAnswer.questionId !== questionId) {
    return null;
  }

  return (
    <div
      style={{
        display: "flex",
        alignItems: "center",
        gap: "0.9rem",
        padding: "0.75rem 0.9rem",
        borderRadius: "12px",
        border: "1px dashed var(--theme-accent)",
        background: "color-mix(in srgb, var(--theme-accent) 7%, transparent)",
      }}
    >
      {imageUrl !== undefined && (
        <img
          src={thumbnailSource(imageUrl)}
          alt=""
          style={{
            width: "6.5rem",
            aspectRatio: "4 / 3",
            objectFit: "cover",
            borderRadius: "8px",
            flexShrink: 0,
          }}
        />
      )}
      <div style={{ display: "grid", gap: "0.15rem" }}>
        <span style={{ fontSize: "0.72rem", color: "var(--theme-ink-muted)" }}>
          {t("hostView.answerOnlyYou")}
        </span>
        <span style={{ fontSize: "1.05rem", fontWeight: 700, color: "var(--theme-accent)" }}>
          {moderatorAnswer.text}
        </span>
      </div>
    </div>
  );
}
