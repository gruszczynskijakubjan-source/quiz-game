import { QUIZ_LIBRARY, type LibraryEntry } from "./quiz-library.js";

/**
 * The predefined quizzes as a grid of cards — icon, title, what is in it
 * and which theme it plays in — so the choice reads at a glance rather
 * than as a row of identical buttons.
 */
export function QuizLibraryList({
  onSelect,
  selectedId,
}: {
  readonly onSelect: (entry: LibraryEntry) => void;
  readonly selectedId?: string | null;
}): JSX.Element {
  return (
    <div
      style={{
        display: "grid",
        gridTemplateColumns: "repeat(auto-fill, minmax(15rem, 1fr))",
        gap: "0.6rem",
      }}
    >
      {QUIZ_LIBRARY.map((entry) => {
        const isSelected = entry.id === selectedId;

        return (
          <button
            key={entry.id}
            type="button"
            onClick={() => onSelect(entry)}
            style={{
              display: "grid",
              gridTemplateColumns: "auto 1fr",
              alignItems: "center",
              gap: "0.75rem",
              padding: "0.8rem",
              borderRadius: "12px",
              border: `1px solid ${isSelected ? "var(--theme-accent)" : "var(--theme-ink-muted)"}`,
              background: isSelected
                ? "color-mix(in srgb, var(--theme-accent) 12%, transparent)"
                : "transparent",
              color: "var(--theme-ink)",
              font: "inherit",
              textAlign: "left",
              cursor: "pointer",
            }}
          >
            <span aria-hidden="true" style={{ fontSize: "2rem", lineHeight: 1 }}>
              {entry.icon}
            </span>
            <span style={{ display: "grid", gap: "0.2rem" }}>
              <span style={{ fontWeight: 600 }}>{entry.title}</span>
              <span style={{ fontSize: "0.72rem", color: "var(--theme-ink-muted)" }}>
                {entry.summary}
              </span>
              <span style={{ fontSize: "0.7rem", color: "var(--theme-accent)" }}>
                {entry.theme?.displayName ?? "Studio Familiady"}
              </span>
            </span>
          </button>
        );
      })}
    </div>
  );
}
