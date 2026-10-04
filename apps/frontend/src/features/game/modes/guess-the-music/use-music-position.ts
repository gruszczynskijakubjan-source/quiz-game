import { useEffect, useState } from "react";
import { useGameSessionStore } from "../../../../shared/stores/game-session-store.js";
import { serverNow } from "../../../../shared/time/server-clock.js";

const TICK_INTERVAL_MS = 200;

export interface MusicPosition {
  /** How far into the fragment playback is, in ms, clamped to the clip's length. */
  readonly positionMs: number;
  readonly clipDurationMs: number;
  readonly isPlaying: boolean;
}

/**
 * Where the music question's fragment is right now: the stored offset
 * plus however long the server's clock has run since the playback anchor.
 * Every device reads the same server clock, so a fragment played on
 * several phones at once stays together — the same approach
 * use-reveal-percent.ts takes for a timed picture reveal.
 */
export function useMusicPosition(): MusicPosition {
  const question = useGameSessionStore((state) => state.musicQuestion);
  const [, forceRerender] = useState(0);
  const anchorEpochMs = question?.playbackStartEpochMs ?? null;

  useEffect(() => {
    if (anchorEpochMs === null) {
      return;
    }

    const intervalId = setInterval(() => forceRerender((count) => count + 1), TICK_INTERVAL_MS);
    return () => clearInterval(intervalId);
  }, [anchorEpochMs]);

  if (question === null) {
    return { positionMs: 0, clipDurationMs: 1, isPlaying: false };
  }

  const elapsedMs = anchorEpochMs === null ? 0 : Math.max(0, serverNow() - anchorEpochMs);
  const positionMs = Math.min(question.clipDurationMs, question.playbackOffsetMs + elapsedMs);

  return {
    positionMs,
    clipDurationMs: question.clipDurationMs,
    isPlaying: anchorEpochMs !== null && positionMs < question.clipDurationMs,
  };
}
