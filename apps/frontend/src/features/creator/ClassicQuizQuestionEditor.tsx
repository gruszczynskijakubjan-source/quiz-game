import type { ClassicQuizAnswerKey } from "@quiz-game/contracts";
import type { Question } from "@quiz-game/contracts";
import { PrimaryButton } from "../../shared/ui/PrimaryButton.js";
import { useTranslation } from "../../i18n/i18n-context.js";

const MIN_OPTIONS = 2;
const MAX_OPTIONS = 4;

/**
 * Authors a single classic-quiz Question — the prompt plus the ABCD
 * fallback answer key from packages/contracts/src/game-modes/classic-quiz.ts.
 * One editor per game mode's answerKey shape, per
 * docs/18-frontend-component-architecture.md's "a new mode is mostly
 * composition" principle applied to the creator side too.
 */
export function ClassicQuizQuestionEditor({
  question,
  onChange,
  onRemove,
}: {
  readonly question: Question;
  readonly onChange: (next: Question) => void;
  readonly onRemove: () => void;
}): JSX.Element {
  const answerKey = question.answerKey as ClassicQuizAnswerKey;
  const { t } = useTranslation();

  function updatePrompt(prompt: string): void {
    onChange({ ...question, prompt });
  }

  function updateOption(index: number, value: string): void {
    const options = answerKey.options.map((option, optionIndex) =>
      optionIndex === index ? value : option,
    );
    onChange({ ...question, answerKey: { ...answerKey, options } });
  }

  function setCorrectOption(index: number): void {
    onChange({ ...question, answerKey: { ...answerKey, correctOptionIndex: index } });
  }

  function addOption(): void {
    if (answerKey.options.length >= MAX_OPTIONS) {
      return;
    }
    onChange({ ...question, answerKey: { ...answerKey, options: [...answerKey.options, ""] } });
  }

  function removeOption(index: number): void {
    if (answerKey.options.length <= MIN_OPTIONS) {
      return;
    }
    const options = answerKey.options.filter((_, optionIndex) => optionIndex !== index);
    const correctOptionIndex = Math.min(answerKey.correctOptionIndex, options.length - 1);
    onChange({ ...question, answerKey: { ...answerKey, options, correctOptionIndex } });
  }

  return (
    <div className="surface" style={{ padding: "1rem", display: "grid", gap: "0.75rem" }}>
      <div style={{ display: "flex", gap: "0.5rem" }}>
        <input
          value={question.prompt}
          onChange={(event) => updatePrompt(event.target.value)}
          placeholder={t("questionEditor.promptPlaceholder")}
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

      {answerKey.options.map((option, index) => (
        <div key={index} style={{ display: "flex", alignItems: "center", gap: "0.5rem" }}>
          <input
            type="radio"
            name={`${question.id}-correct`}
            checked={answerKey.correctOptionIndex === index}
            onChange={() => setCorrectOption(index)}
            aria-label={t("questionEditor.markCorrect", { number: String(index + 1) })}
          />
          <input
            value={option}
            onChange={(event) => updateOption(index, event.target.value)}
            placeholder={t("questionEditor.optionPlaceholder", { number: String(index + 1) })}
            style={{
              flex: 1,
              padding: "0.45rem 0.6rem",
              borderRadius: "8px",
              border: "1px solid var(--theme-ink-muted)",
              background: "transparent",
              color: "var(--theme-ink)",
            }}
          />
          <button
            type="button"
            onClick={() => removeOption(index)}
            disabled={answerKey.options.length <= MIN_OPTIONS}
            style={{
              background: "none",
              border: "none",
              color: "var(--theme-ink-muted)",
              cursor: "pointer",
            }}
          >
            ×
          </button>
        </div>
      ))}

      <PrimaryButton onClick={addOption} disabled={answerKey.options.length >= MAX_OPTIONS}>
        {t("questionEditor.addOption")}
      </PrimaryButton>
    </div>
  );
}
