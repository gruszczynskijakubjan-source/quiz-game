import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { setModeratorCountdown } from "../realtime/realtime-client.js";
import { useRealtimeSocket } from "../realtime/realtime-socket-context.js";
import { useGameSessionStore } from "../stores/game-session-store.js";
import { serverNow } from "../time/server-clock.js";
import { useTranslation } from "../../i18n/i18n-context.js";

const MS_PER_SECOND = 1000;
const SECONDS_PER_MINUTE = 60;
const TICK_MS = 200;
/** How long "Time's up!" stays on screen once the countdown runs out. */
const TIME_UP_VISIBLE_MS = 5000;
/** The last seconds are shown in the accent colour and pulse, so the room feels them. */
const URGENT_SECONDS = 5;
const PRESET_QUICK_SECONDS = 10;
const PRESET_SHORT_SECONDS = 30;
const PRESET_MINUTE_SECONDS = 60;
const PRESET_LONG_SECONDS = 120;
const PRESET_SECONDS = [
  PRESET_QUICK_SECONDS,
  PRESET_SHORT_SECONDS,
  PRESET_MINUTE_SECONDS,
  PRESET_LONG_SECONDS,
];
const HALF = 2;
const RING_RADIUS = 20;
const RING_STROKE = 4;
const RING_SIZE = (RING_RADIUS + RING_STROKE) * HALF;
const RING_CENTER = RING_SIZE / HALF;
const RING_CIRCUMFERENCE = HALF * Math.PI * RING_RADIUS;
const PULSE_SCALE = 1.08;
const PULSE_SECONDS = 0.5;
const TWO_DIGITS = 2;

/** Milliseconds left on the moderator's countdown, re-read a few times a second. */
function useRemainingMs(endsAtEpochMs: number | null): number | null {
  const [remainingMs, setRemainingMs] = useState<number | null>(null);

  useEffect(() => {
    if (endsAtEpochMs === null) {
      setRemainingMs(null);
      return undefined;
    }

    function tick(): void {
      if (endsAtEpochMs !== null) {
        setRemainingMs(endsAtEpochMs - serverNow());
      }
    }

    tick();
    const interval = window.setInterval(tick, TICK_MS);
    return () => window.clearInterval(interval);
  }, [endsAtEpochMs]);

  return remainingMs;
}

function formatSeconds(totalSeconds: number): string {
  const minutes = Math.floor(totalSeconds / SECONDS_PER_MINUTE);
  const seconds = totalSeconds % SECONDS_PER_MINUTE;
  return minutes > 0 ? `${minutes}:${String(seconds).padStart(TWO_DIGITS, "0")}` : String(seconds);
}

/**
 * The moderator's hurry-up countdown, on every screen in the session —
 * players', the viewer's and the moderator's own. It only shows time
 * running out; the game does not react to it.
 */
export function ModeratorCountdownOverlay(): JSX.Element {
  const countdown = useGameSessionStore((state) => state.moderatorCountdown);
  const remainingMs = useRemainingMs(countdown?.endsAtEpochMs ?? null);
  const { t } = useTranslation();

  const isVisible = countdown !== null && remainingMs !== null && remainingMs > -TIME_UP_VISIBLE_MS;
  const isTimeUp = remainingMs !== null && remainingMs <= 0;
  const secondsLeft =
    remainingMs === null ? 0 : Math.max(0, Math.ceil(remainingMs / MS_PER_SECOND));
  const fraction =
    countdown === null || remainingMs === null
      ? 0
      : Math.min(1, Math.max(0, remainingMs / countdown.durationMs));
  const isUrgent = !isTimeUp && secondsLeft <= URGENT_SECONDS;

  return (
    <AnimatePresence>
      {isVisible && (
        <motion.div
          key="moderator-countdown"
          role="timer"
          aria-live="polite"
          initial={{ opacity: 0, y: -12 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -12 }}
          className="surface"
          style={{
            position: "fixed",
            top: "4.5rem",
            right: "1rem",
            zIndex: 60,
            display: "flex",
            alignItems: "center",
            gap: "0.6rem",
            padding: "0.5rem 0.9rem 0.5rem 0.5rem",
            borderRadius: "999px",
            boxShadow: "0 6px 24px rgba(0, 0, 0, 0.35)",
            pointerEvents: "none",
          }}
        >
          <svg width={RING_SIZE} height={RING_SIZE} aria-hidden="true">
            <circle
              cx={RING_CENTER}
              cy={RING_CENTER}
              r={RING_RADIUS}
              fill="none"
              stroke="var(--theme-ink-muted)"
              strokeOpacity={0.3}
              strokeWidth={RING_STROKE}
            />
            <circle
              cx={RING_CENTER}
              cy={RING_CENTER}
              r={RING_RADIUS}
              fill="none"
              stroke={isTimeUp || isUrgent ? "#e2504f" : "var(--theme-accent)"}
              strokeWidth={RING_STROKE}
              strokeLinecap="round"
              strokeDasharray={RING_CIRCUMFERENCE}
              strokeDashoffset={RING_CIRCUMFERENCE * (1 - fraction)}
              transform={`rotate(-90 ${RING_CENTER} ${RING_CENTER})`}
            />
          </svg>
          <motion.span
            className="text-display"
            animate={isUrgent || isTimeUp ? { scale: [1, PULSE_SCALE, 1] } : { scale: 1 }}
            transition={isUrgent || isTimeUp ? { duration: PULSE_SECONDS, repeat: Infinity } : {}}
            style={{
              fontSize: isTimeUp ? "1.1rem" : "1.6rem",
              fontVariantNumeric: "tabular-nums",
              color: isTimeUp || isUrgent ? "#e2504f" : "var(--theme-ink)",
              minWidth: "2.5ch",
              textAlign: "center",
            }}
          >
            {isTimeUp ? t("countdown.timeUp") : formatSeconds(secondsLeft)}
          </motion.span>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

/** The moderator's nav-bar control for starting and stopping the countdown. */
export function ModeratorCountdownControl(): JSX.Element {
  const socket = useRealtimeSocket();
  const countdown = useGameSessionStore((state) => state.moderatorCountdown);
  const remainingMs = useRemainingMs(countdown?.endsAtEpochMs ?? null);
  const [isOpen, setIsOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement | null>(null);
  const { t } = useTranslation();
  const isRunning = remainingMs !== null && remainingMs > 0;

  useEffect(() => {
    if (!isOpen) {
      return undefined;
    }

    function closeOnOutsideClick(event: PointerEvent): void {
      if (!containerRef.current?.contains(event.target as Node)) {
        setIsOpen(false);
      }
    }

    window.addEventListener("pointerdown", closeOnOutsideClick);
    return () => window.removeEventListener("pointerdown", closeOnOutsideClick);
  }, [isOpen]);

  function start(seconds: number | null): void {
    if (socket === null) {
      return;
    }

    void setModeratorCountdown(socket, {
      durationMs: seconds === null ? null : seconds * MS_PER_SECOND,
    });
    setIsOpen(false);
  }

  return (
    <div ref={containerRef} style={{ position: "relative" }}>
      <button
        type="button"
        onClick={() => setIsOpen((open) => !open)}
        aria-expanded={isOpen}
        className="text-mono"
        style={{
          background: isRunning ? "var(--theme-accent)" : "none",
          color: isRunning ? "var(--theme-accent-ink)" : "var(--theme-ink)",
          border: "1px solid var(--theme-ink-muted)",
          borderRadius: "999px",
          padding: "0.2rem 0.6rem",
          fontSize: "0.85rem",
          cursor: "pointer",
        }}
      >
        ⏱ {t("countdown.button")}
      </button>
      {isOpen && (
        <div
          className="surface"
          style={{
            position: "absolute",
            top: "calc(100% + 0.4rem)",
            left: "50%",
            transform: "translateX(-50%)",
            zIndex: 70,
            width: "15rem",
            padding: "0.75rem",
            display: "grid",
            gap: "0.6rem",
          }}
        >
          <div style={{ display: "grid", gridTemplateColumns: "repeat(4, 1fr)", gap: "0.35rem" }}>
            {PRESET_SECONDS.map((seconds) => (
              <button
                key={seconds}
                type="button"
                onClick={() => start(seconds)}
                className="text-mono"
                style={{
                  padding: "0.45rem 0",
                  borderRadius: "8px",
                  border: "1px solid var(--theme-accent)",
                  background: "transparent",
                  color: "var(--theme-ink)",
                  cursor: "pointer",
                  fontSize: "0.8rem",
                }}
              >
                {seconds >= SECONDS_PER_MINUTE ? formatSeconds(seconds) : `${seconds}s`}
              </button>
            ))}
          </div>
          {isRunning && (
            <button
              type="button"
              onClick={() => start(null)}
              className="text-mono"
              style={{
                padding: "0.4rem",
                borderRadius: "8px",
                border: "1px solid var(--theme-ink-muted)",
                background: "transparent",
                color: "var(--theme-ink)",
                cursor: "pointer",
                fontSize: "0.8rem",
              }}
            >
              {t("countdown.stop")}
            </button>
          )}
          <span className="text-muted" style={{ fontSize: "0.7rem", lineHeight: 1.35 }}>
            {t("countdown.hint")}
          </span>
        </div>
      )}
    </div>
  );
}
