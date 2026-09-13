import { useEffect, useState } from "react";
import { useGameSessionStore } from "../stores/game-session-store.js";

const TICK_INTERVAL_MS = 250;
const MILLISECONDS_PER_SECOND = 1000;

/**
 * Renders the remaining time until the current phase's auto-timeout
 * (docs/00-assumptions.md §3.5), or nothing when the phase has no
 * deadline (a manually-controlled phase, or auto-advance disabled for this
 * round). Ticks locally off the browser clock rather than the server —
 * fine for a display-only countdown; the server's own timer is what
 * actually enforces the deadline.
 */
export function PhaseCountdown(): JSX.Element | null {
  const deadlineEpochMs = useGameSessionStore((state) => state.phaseDeadlineEpochMs);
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

  const remainingSeconds = Math.max(
    0,
    Math.ceil((deadlineEpochMs - nowEpochMs) / MILLISECONDS_PER_SECOND),
  );

  return (
    <span className="text-mono" style={{ fontSize: "0.75rem", opacity: 0.7 }}>
      {remainingSeconds}s
    </span>
  );
}
