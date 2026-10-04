import { useGameSessionStore } from "../../../../shared/stores/game-session-store.js";
import { RemainingTimeIndicator } from "../../../../shared/ui/RemainingTimeIndicator.js";
import { useRevealPercent } from "./use-reveal-percent.js";

const MAX_PERCENT = 100;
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
  // The time left is read off the reveal itself, so it stops with the
  // reveal while someone answers and agrees with the picture on screen.
  const revealPercent = useRevealPercent();

  if (pictureQuestion === null || pictureQuestion.revealMode !== "timer") {
    return null;
  }

  const remainingFraction = Math.max(0, (MAX_PERCENT - revealPercent) / MAX_PERCENT);
  const remainingMs = remainingFraction * pictureQuestion.revealDurationMs;

  return (
    <RemainingTimeIndicator
      remainingSeconds={Math.ceil(remainingMs / MILLISECONDS_PER_SECOND)}
      remainingFraction={remainingFraction}
    />
  );
}
