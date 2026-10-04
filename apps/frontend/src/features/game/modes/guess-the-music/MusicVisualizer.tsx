import { useTranslation } from "../../../../i18n/i18n-context.js";
import type { MusicPosition } from "./use-music-position.js";

const BAR_COUNT = 24;
const MS_PER_SECOND = 1000;
const PERCENT = 100;
/** Bars get staggered delays and speeds so the equalizer doesn't pulse in lockstep. */
const DELAY_STEP_S = 0.07;
const DELAY_CYCLE = 7;
const BASE_DURATION_S = 0.55;
const DURATION_STEP_S = 0.09;
const DURATION_CYCLE = 5;
const RESTING_HEIGHT_PERCENT = 18;
const SECONDS_PER_MINUTE = 60;
const SECONDS_DIGITS = 2;

const STYLES = `
.music-eq { display: flex; align-items: flex-end; justify-content: center; gap: 0.3rem; height: 9rem; }
.music-eq__bar {
  width: clamp(0.35rem, 1.6vw, 0.7rem);
  height: ${RESTING_HEIGHT_PERCENT}%;
  border-radius: 999px;
  background: linear-gradient(to top, var(--theme-accent), var(--theme-ink));
  opacity: 0.85;
  transition: height 0.4s ease;
}
.music-eq--playing .music-eq__bar { animation: music-eq-bounce ease-in-out infinite alternate; }
@keyframes music-eq-bounce {
  0% { height: 12%; }
  50% { height: 70%; }
  100% { height: 100%; }
}
@media (prefers-reduced-motion: reduce) {
  .music-eq--playing .music-eq__bar { animation: none; height: 55%; }
}
.music-progress { height: 0.4rem; border-radius: 999px; background: var(--theme-surface); overflow: hidden; }
.music-progress__fill { height: 100%; background: var(--theme-accent); transition: width 0.2s linear; }
`;

function formatSeconds(ms: number): string {
  const totalSeconds = Math.ceil(ms / MS_PER_SECOND);
  const minutes = Math.floor(totalSeconds / SECONDS_PER_MINUTE);
  const seconds = totalSeconds % SECONDS_PER_MINUTE;
  return `${minutes}:${String(seconds).padStart(SECONDS_DIGITS, "0")}`;
}

/** An equalizer that dances while the fragment plays and rests while it is stopped, with how much of it is left. */
export function MusicVisualizer({ position }: { readonly position: MusicPosition }): JSX.Element {
  const { t } = useTranslation();
  const progressPercent = (position.positionMs / position.clipDurationMs) * PERCENT;
  const hasEnded = position.positionMs >= position.clipDurationMs;
  const status = position.isPlaying
    ? t("music.playing")
    : hasEnded
      ? t("music.ended")
      : t("music.paused");

  return (
    <div style={{ display: "grid", gap: "0.75rem", width: "100%" }}>
      <style>{STYLES}</style>
      <div
        className={`music-eq${position.isPlaying ? " music-eq--playing" : ""}`}
        aria-hidden="true"
      >
        {Array.from({ length: BAR_COUNT }, (_, index) => (
          <span
            key={index}
            className="music-eq__bar"
            style={{
              animationDelay: `${(index % DELAY_CYCLE) * DELAY_STEP_S}s`,
              animationDuration: `${BASE_DURATION_S + (index % DURATION_CYCLE) * DURATION_STEP_S}s`,
            }}
          />
        ))}
      </div>
      <div className="music-progress">
        <div className="music-progress__fill" style={{ width: `${progressPercent}%` }} />
      </div>
      <div
        className="text-mono text-muted"
        style={{ display: "flex", justifyContent: "space-between", fontSize: "0.8rem" }}
        role="status"
      >
        <span>{status}</span>
        <span>{formatSeconds(position.clipDurationMs - position.positionMs)}</span>
      </div>
    </div>
  );
}
