import { useEffect, useState } from "react";
import { useGameSessionStore } from "../../../../shared/stores/game-session-store.js";
import { serverNow } from "../../../../shared/time/server-clock.js";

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
export function useRevealPercent(fullyRevealed = false): number {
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

  if (fullyRevealed) {
    return MAX_PERCENT;
  }

  if (pictureQuestion.revealMode === "moderator") {
    return moderatorRevealPercent;
  }

  // In "timer" mode the reveal is the stored base plus however far the
  // server's clock has run since the anchor. No anchor means the timer is
  // paused for an answer, and the picture holds at the base. Reading the
  // server's clock rather than this device's is what keeps every screen
  // showing the same amount of the picture.
  const anchorEpochMs = pictureQuestion.revealStartEpochMs;
  const elapsedPercent =
    anchorEpochMs === undefined
      ? 0
      : ((serverNow() - anchorEpochMs) / pictureQuestion.revealDurationMs) * MAX_PERCENT;

  return Math.min(MAX_PERCENT, Math.max(MIN_PERCENT, moderatorRevealPercent + elapsedPercent));
}
