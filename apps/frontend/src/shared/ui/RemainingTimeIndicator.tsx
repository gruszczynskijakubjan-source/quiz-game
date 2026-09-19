import { WIZARDING_ACADEMY_THEME_ID } from "@quiz-game/contracts";
import { useActiveTheme } from "../../theme/theme-provider.js";
import { HourglassTimer } from "./HourglassTimer.js";

const TRANSITION_MS = 250;
const FULL_PERCENT = 100;
const PROGRESS_BAR_WIDTH_REM = 5;
const PROGRESS_BAR_HEIGHT_PX = 4;

/**
 * The "time slipping away" visual — a depleting progress bar, or a rocking
 * HourglassTimer for the Wizarding Academy theme — shared between
 * PhaseCountdown.tsx (classic-quiz's buzz-in/ABCD timers) and
 * PictureRevealCountdown.tsx (guess-the-picture's automatic reveal timer),
 * so both timers read identically instead of each rolling their own bar.
 */
export function RemainingTimeIndicator({
  remainingSeconds,
  remainingFraction,
}: {
  readonly remainingSeconds: number;
  /** 1 = timer just started, 0 = about to expire; null when there's nothing to show a bar/hourglass for. */
  readonly remainingFraction: number | null;
}): JSX.Element {
  const theme = useActiveTheme();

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
              transition: `width ${TRANSITION_MS}ms linear`,
            }}
          />
        </span>
      )}
    </span>
  );
}
