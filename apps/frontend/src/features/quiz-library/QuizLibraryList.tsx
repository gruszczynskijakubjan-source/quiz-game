import { useState } from "react";
import { ThemeScope } from "../../theme/theme-provider.js";
import { familiadaStageTheme } from "../game/modes/familiada/familiada-stage-theme.js";
import { QUIZ_LIBRARY, type LibraryEntry } from "./quiz-library.js";
import { QuizCardScene } from "./QuizCardScene.js";

/**
 * The predefined quizzes as a grid of cards, each dressed in its own
 * theme — colours, fonts and, while hovered, the theme's animated scene
 * playing behind it — so choosing a quiz is also seeing how it will look.
 *
 * Only the hovered card runs its scene; the rest show a still gradient in
 * their colours, which keeps a grid of seven full-screen animations from
 * all running at once.
 */
export function QuizLibraryList({
  onSelect,
  selectedId,
}: {
  readonly onSelect: (entry: LibraryEntry) => void;
  readonly selectedId?: string | null;
}): JSX.Element {
  const [activeId, setActiveId] = useState<string | null>(null);

  return (
    <div
      style={{
        display: "grid",
        gridTemplateColumns: "repeat(auto-fill, minmax(16rem, 1fr))",
        gap: "0.75rem",
      }}
    >
      {QUIZ_LIBRARY.map((entry) => (
        <QuizCard
          key={entry.id}
          entry={entry}
          isSelected={entry.id === selectedId}
          isActive={entry.id === activeId}
          onActivate={() => setActiveId(entry.id)}
          onDeactivate={() => setActiveId((current) => (current === entry.id ? null : current))}
          onSelect={() => onSelect(entry)}
        />
      ))}
    </div>
  );
}

function QuizCard({
  entry,
  isSelected,
  isActive,
  onActivate,
  onDeactivate,
  onSelect,
}: {
  readonly entry: LibraryEntry;
  readonly isSelected: boolean;
  readonly isActive: boolean;
  readonly onActivate: () => void;
  readonly onDeactivate: () => void;
  readonly onSelect: () => void;
}): JSX.Element {
  const theme = entry.theme ?? familiadaStageTheme;

  return (
    <button
      type="button"
      className="ui-focusable"
      onClick={onSelect}
      onMouseEnter={onActivate}
      onMouseLeave={onDeactivate}
      onFocus={onActivate}
      onBlur={onDeactivate}
      style={{
        display: "block",
        padding: 0,
        border: "none",
        borderRadius: "16px",
        background: "transparent",
        textAlign: "left",
        cursor: "pointer",
        transform: isActive ? "translateY(-2px)" : "translateY(0)",
        transition: "transform 180ms ease",
      }}
    >
      <ThemeScope
        theme={theme}
        scene={
          isActive ? (
            <div style={{ position: "absolute", inset: 0, animation: "qcSceneIn 300ms ease" }}>
              <QuizCardScene themeId={theme.id} />
            </div>
          ) : undefined
        }
        style={{
          minHeight: "9.5rem",
          borderRadius: "16px",
          overflow: "hidden",
          border: `1px solid ${
            isSelected || isActive
              ? "var(--theme-accent)"
              : "color-mix(in srgb, var(--theme-accent) 30%, transparent)"
          }`,
          boxShadow: isSelected
            ? "0 0 0 2px var(--theme-accent)"
            : isActive
              ? "0 10px 28px rgba(0, 0, 0, 0.35)"
              : "none",
          background:
            "radial-gradient(circle at 85% 15%, color-mix(in srgb, var(--theme-accent) 30%, transparent), transparent 60%), " +
            "linear-gradient(160deg, var(--theme-surface), var(--theme-background))",
          transition: "border-color 180ms ease, box-shadow 180ms ease",
        }}
      >
        <style>{"@keyframes qcSceneIn { from { opacity: 0; } to { opacity: 1; } }"}</style>
        <div
          style={{
            display: "grid",
            alignContent: "end",
            gap: "0.25rem",
            minHeight: "9.5rem",
            padding: "0.9rem 1rem",
            // A scrim under the text, so it stays readable over any scene.
            background:
              "linear-gradient(to top, color-mix(in srgb, var(--theme-background) 92%, transparent) 0%, color-mix(in srgb, var(--theme-background) 55%, transparent) 55%, transparent 100%)",
          }}
        >
          <span
            style={{
              fontFamily: "var(--theme-font-display)",
              fontSize: "1.15rem",
              fontWeight: 700,
              color: "var(--theme-ink)",
            }}
          >
            {entry.title}
          </span>
          <span style={{ fontSize: "0.72rem", color: "var(--theme-ink-muted)" }}>
            {entry.summary}
          </span>
          <span
            style={{
              justifySelf: "start",
              marginTop: "0.2rem",
              padding: "0.1rem 0.5rem",
              borderRadius: "999px",
              border: "1px solid var(--theme-accent)",
              color: "var(--theme-accent)",
              fontSize: "0.68rem",
            }}
          >
            {theme.displayName}
          </span>
        </div>
      </ThemeScope>
    </button>
  );
}
