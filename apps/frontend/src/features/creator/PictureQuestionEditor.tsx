import type { GuessThePictureAnswerKey, Question } from "@quiz-game/contracts";
import { useTranslation } from "../../i18n/i18n-context.js";

/**
 * Authors a single "guess-the-picture" Question — an image URL plus the
 * answer the moderator judges buzz-ins against, never sent to players
 * (docs/04-game-modes-catalog.md), the sibling of
 * ClassicQuizQuestionEditor.tsx for that mode's options+correctOptionIndex
 * shape.
 */
export function PictureQuestionEditor({
  question,
  onChange,
  onRemove,
}: {
  readonly question: Question;
  readonly onChange: (next: Question) => void;
  readonly onRemove: () => void;
}): JSX.Element {
  const answerKey = question.answerKey as GuessThePictureAnswerKey;
  const { t } = useTranslation();

  function updateImageUrl(imageUrl: string): void {
    onChange({ ...question, answerKey: { ...answerKey, imageUrl } });
  }

  function updateAnswer(answer: string): void {
    onChange({ ...question, answerKey: { ...answerKey, answer } });
  }

  return (
    <div className="surface" style={{ padding: "1rem", display: "grid", gap: "0.75rem" }}>
      <div style={{ display: "flex", gap: "0.5rem" }}>
        <input
          value={answerKey.imageUrl}
          onChange={(event) => updateImageUrl(event.target.value)}
          placeholder={t("pictureQuestionEditor.imageUrlPlaceholder")}
          style={{
            flex: 1,
            padding: "0.5rem 0.7rem",
            borderRadius: "8px",
            border: "1px solid var(--theme-ink-muted)",
            background: "transparent",
            color: "var(--theme-ink)",
          }}
        />
        <button
          type="button"
          onClick={onRemove}
          style={{
            background: "none",
            border: "none",
            color: "var(--theme-ink-muted)",
            cursor: "pointer",
          }}
        >
          {t("questionEditor.remove")}
        </button>
      </div>

      {answerKey.imageUrl.length > 0 && (
        <img
          src={answerKey.imageUrl}
          alt=""
          style={{
            width: "100%",
            maxHeight: "10rem",
            objectFit: "cover",
            borderRadius: "8px",
          }}
        />
      )}

      <input
        value={answerKey.answer}
        onChange={(event) => updateAnswer(event.target.value)}
        placeholder={t("pictureQuestionEditor.answerPlaceholder")}
        style={{
          padding: "0.45rem 0.6rem",
          borderRadius: "8px",
          border: "1px solid var(--theme-ink-muted)",
          background: "transparent",
          color: "var(--theme-ink)",
        }}
      />
    </div>
  );
}
