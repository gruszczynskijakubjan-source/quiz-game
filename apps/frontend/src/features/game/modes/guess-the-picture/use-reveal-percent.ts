import { useEffect, useState } from "react";
import { useGameSessionStore } from "../../../../shared/stores/game-session-store.js";

const TICK_INTERVAL_MS = 250;
const MAX_PERCENT = 100;
const MIN_PERCENT = 0;

/**
 * The current reveal progress (0-100) for whichever picture question is
 * active — read straight from the store in "moderator" mode (the server
 * is the only source of truth for a click-driven value), or interpolated
 * locally off the browser clock in "timer" mode, the same
 * display-only-countdown approach PhaseCountdown.tsx uses for the
 * classic-quiz timers.
 */
export function useRevealPercent(): number {
  const pictureQuestion = useGameSessionStore((state) => state.pictureQuestion);
  const moderatorRevealPercent = useGameSessionStore((state) => state.pictureRevealPercent);
  const [, forceRerender] = useState(0);

  useEffect(() => {
    if (pictureQuestion?.revealMode !== "timer") {
      return;
    }

    const intervalId = setInterval(() => forceRerender((count) => count + 1), TICK_INTERVAL_MS);
    return () => clearInterval(intervalId);
  }, [pictureQuestion?.revealMode, pictureQuestion?.questionId]);

  if (pictureQuestion === null) {
    return MIN_PERCENT;
  }

  if (pictureQuestion.revealMode === "moderator") {
    return moderatorRevealPercent;
  }

  const startEpochMs = pictureQuestion.revealStartEpochMs ?? Date.now();
  const elapsedMs = Date.now() - startEpochMs;
  const percent = (elapsedMs / pictureQuestion.revealDurationMs) * MAX_PERCENT;

  return Math.min(MAX_PERCENT, Math.max(MIN_PERCENT, percent));
}
