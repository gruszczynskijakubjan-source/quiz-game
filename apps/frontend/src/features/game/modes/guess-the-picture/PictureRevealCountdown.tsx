import { useEffect, useState } from "react";
import { useGameSessionStore } from "../../../../shared/stores/game-session-store.js";
import { RemainingTimeIndicator } from "../../../../shared/ui/RemainingTimeIndicator.js";

const TICK_INTERVAL_MS = 250;
const MILLISECONDS_PER_SECOND = 1000;

/**
 * The guess-the-picture sibling of PhaseCountdown.tsx — "timer" reveal mode
 * had no visual for how much longer the image keeps sharpening before it's
 * fully revealed (the reveal itself is a content animation, not a time
 * indicator); this reads the same seconds + bar/hourglass RemainingTimeIndicator
 * PhaseCountdown uses, driven by revealStartEpochMs/revealDurationMs instead
 * of phaseDeadlineEpochMs. Renders nothing in "moderator" mode, where
 * there's no clock to count down — revealMore() drives that reveal instead.
 */
export function PictureRevealCountdown(): JSX.Element | null {
  const pictureQuestion = useGameSessionStore((state) => state.pictureQuestion);
  const [nowEpochMs, setNowEpochMs] = useState(() => Date.now());

  const isTimerMode = pictureQuestion?.revealMode === "timer";
  const revealStartEpochMs = pictureQuestion?.revealStartEpochMs;

  useEffect(() => {
    if (!isTimerMode) {
      return;
    }

    const intervalId = setInterval(() => setNowEpochMs(Date.now()), TICK_INTERVAL_MS);
    return () => clearInterval(intervalId);
  }, [isTimerMode, pictureQuestion?.questionId]);

  if (pictureQuestion === null || !isTimerMode || revealStartEpochMs === undefined) {
    return null;
  }

  const deadlineEpochMs = revealStartEpochMs + pictureQuestion.revealDurationMs;
  const remainingMs = Math.max(0, deadlineEpochMs - nowEpochMs);
  const remainingSeconds = Math.ceil(remainingMs / MILLISECONDS_PER_SECOND);
  const remainingFraction = Math.min(1, remainingMs / pictureQuestion.revealDurationMs);

  return (
    <RemainingTimeIndicator
      remainingSeconds={remainingSeconds}
      remainingFraction={remainingFraction}
    />
  );
}
