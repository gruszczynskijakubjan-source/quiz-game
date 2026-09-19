import { useEffect, useState } from "react";
import { WIZARDING_ACADEMY_THEME_ID, type QuestionPhase } from "@quiz-game/contracts";
import { useGameSessionStore } from "../stores/game-session-store.js";
import { useActiveTheme } from "../../theme/theme-provider.js";
import { HourglassTimer } from "./HourglassTimer.js";

const TICK_INTERVAL_MS = 250;
const MILLISECONDS_PER_SECOND = 1000;
const FULL_PERCENT = 100;
const PROGRESS_BAR_WIDTH_REM = 5;
const PROGRESS_BAR_HEIGHT_PX = 4;

function totalDurationMsFor(
  phase: QuestionPhase | null,
  timerSettings: { readonly buzzInTimeoutMs: number; readonly abcdTimeoutMs: number },
): number | null {
  switch (phase) {
    case "buzzInPhase":
      return timerSettings.buzzInTimeoutMs;
    case "abcdPhase":
      return timerSettings.abcdTimeoutMs;
    default:
      return null;
  }
}

/**
 * Renders the remaining time until the current phase's auto-timeout
 * (docs/00-assumptions.md §3.5), or nothing when the phase has no
 * deadline (a manually-controlled phase, or auto-advance disabled for this
 * round). Ticks locally off the browser clock rather than the server —
 * fine for a display-only countdown; the server's own timer is what
 * actually enforces the deadline.
 *
 * Pairs the seconds readout with a depleting progress bar — "uciekający
 * czas" (time slipping away) — except for the Wizarding Academy theme,
 * which swaps that bar for a rocking HourglassTimer instead, the same
 * per-theme-id special-casing MagicalEffectsOverlay already uses.
 */
export function PhaseCountdown(): JSX.Element | null {
  const deadlineEpochMs = useGameSessionStore((state) => state.phaseDeadlineEpochMs);
  const currentQuestionPhase = useGameSessionStore((state) => state.currentQuestionPhase);
  const timerSettings = useGameSessionStore((state) => state.timerSettings);
  const theme = useActiveTheme();
  const [nowEpochMs, setNowEpochMs] = useState(() => Date.now());

  useEffect(() => {
    if (deadlineEpochMs === null) {
      return;
    }

    const intervalId = setInterval(() => setNowEpochMs(Date.now()), TICK_INTERVAL_MS);
    return () => clearInterval(intervalId);
  }, [deadlineEpochMs]);

  if (deadlineEpochMs === null) {
    return null;
  }

  const remainingMs = Math.max(0, deadlineEpochMs - nowEpochMs);
  const remainingSeconds = Math.ceil(remainingMs / MILLISECONDS_PER_SECOND);
  const totalDurationMs = totalDurationMsFor(currentQuestionPhase, timerSettings);
  const remainingFraction =
    totalDurationMs !== null && totalDurationMs > 0
      ? Math.min(1, remainingMs / totalDurationMs)
      : null;

  return (
    <span style={{ display: "inline-flex", alignItems: "center", gap: "0.5rem" }}>
      <span className="text-mono" style={{ fontSize: "0.75rem", opacity: 0.7 }}>
        {remainingSeconds}s
      </span>
      {remainingFraction !== null && theme.id === WIZARDING_ACADEMY_THEME_ID && (
        <HourglassTimer remainingFraction={remainingFraction} />
      )}
      {remainingFraction !== null && theme.id !== WIZARDING_ACADEMY_THEME_ID && (
        <span
          style={{
            display: "inline-block",
            width: `${PROGRESS_BAR_WIDTH_REM}rem`,
            height: `${PROGRESS_BAR_HEIGHT_PX}px`,
            borderRadius: PROGRESS_BAR_HEIGHT_PX,
            background: "var(--theme-ink-muted)",
            opacity: 0.4,
            overflow: "hidden",
          }}
        >
          <span
            style={{
              display: "block",
              height: "100%",
              width: `${remainingFraction * FULL_PERCENT}%`,
              background: "var(--theme-accent)",
              transition: `width ${TICK_INTERVAL_MS}ms linear`,
            }}
          />
        </span>
      )}
    </span>
  );
}
