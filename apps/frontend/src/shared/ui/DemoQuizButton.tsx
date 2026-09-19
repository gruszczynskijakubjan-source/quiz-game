/**
 * A small pill button for "load this demo quiz" actions — shared between
 * CreateOrJoinPanel (start a session with a demo) and LoadQuizControl
 * (swap the session to a demo mid-game), so both stay visually consistent.
 */
export function DemoQuizButton({
  label,
  onClick,
}: {
  readonly label: string;
  readonly onClick: () => void;
}): JSX.Element {
  return (
    <button
      type="button"
      onClick={onClick}
      className="text-mono"
      style={{
        padding: "0.3rem 0.7rem",
        borderRadius: "999px",
        border: "1px solid var(--theme-ink-muted)",
        background: "transparent",
        color: "var(--theme-ink-muted)",
        fontSize: "0.7rem",
        cursor: "pointer",
      }}
    >
      {label}
    </button>
  );
}
