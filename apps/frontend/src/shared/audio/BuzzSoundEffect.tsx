import { useEffect, useRef } from "react";
import { useGameSessionStore } from "../stores/game-session-store.js";
import { useAudioPlayer } from "./audio-context.js";

/**
 * Renders nothing — plays the theme's buzzIn sound (if configured) whenever
 * the buzzer queue grows, for every connected client. Kept as its own
 * component rather than inlined in App so the "play a sound on X store
 * change" pattern stays copy-pasteable for future sound events without
 * touching App.tsx again.
 */
export function BuzzSoundEffect(): null {
  const buzzerQueueLength = useGameSessionStore((state) => state.buzzerQueue.length);
  const player = useAudioPlayer();
  const previousLengthRef = useRef(0);

  useEffect(() => {
    if (buzzerQueueLength > previousLengthRef.current) {
      player.play("buzzIn");
    }
    previousLengthRef.current = buzzerQueueLength;
  }, [buzzerQueueLength, player]);

  return null;
}
