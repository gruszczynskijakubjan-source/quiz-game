import { useEffect, useState } from "react";
import { serverNow } from "../time/server-clock.js";
import type { QuestionPhase } from "@quiz-game/contracts";
import { useGameSessionStore } from "../stores/game-session-store.js";
import { RemainingTimeIndicator } from "./RemainingTimeIndicator.js";

const TICK_INTERVAL_MS = 250;
const MILLISECONDS_PER_SECOND = 1000;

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
 * actually enforces the deadline. The visual itself (seconds + bar/hourglass)
 * lives in RemainingTimeIndicator.tsx, shared with the guess-the-picture
 * mode's own reveal timer (PictureRevealCountdown.tsx).
 */
export function PhaseCountdown(): JSX.Element | null {
  const deadlineEpochMs = useGameSessionStore((state) => state.phaseDeadlineEpochMs);
  const currentQuestionPhase = useGameSessionStore((state) => state.currentQuestionPhase);
  const timerSettings = useGameSessionStore((state) => state.timerSettings);
  const [nowEpochMs, setNowEpochMs] = useState(() => serverNow());

  useEffect(() => {
    if (deadlineEpochMs === null) {
      return;
    }

    const intervalId = setInterval(() => setNowEpochMs(serverNow()), TICK_INTERVAL_MS);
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
    <RemainingTimeIndicator
      remainingSeconds={remainingSeconds}
      remainingFraction={remainingFraction}
    />
  );
}
