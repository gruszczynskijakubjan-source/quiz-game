import { createContext, useContext, useEffect, useRef, type ReactNode } from "react";
import type { ThemeSoundTokens } from "@quiz-game/contracts";
import { ThemeAudioPlayer, type AudioPlayer } from "./audio-player.js";
import { loadMutePreference } from "./mute-preference.js";

const AudioPlayerContext = createContext<AudioPlayer | null>(null);

/**
 * Wires one ThemeAudioPlayer instance to the page's first user gesture
 * (click or keydown — whichever fires first) so it's unlocked before
 * anything ever tries to play, without every call site needing to know
 * about the browser's autoplay policy.
 */
export function AudioProvider({
  sounds,
  silenced = false,
  children,
}: {
  readonly sounds: ThemeSoundTokens;
  /** Holds every theme sound back for now — without touching the player's own mute choice. */
  readonly silenced?: boolean;
  readonly children: ReactNode;
}): JSX.Element {
  const playerRef = useRef<ThemeAudioPlayer | null>(null);

  if (playerRef.current === null) {
    playerRef.current = new ThemeAudioPlayer(sounds);
    playerRef.current.setMuted(loadMutePreference());
  }

  useEffect(() => {
    playerRef.current?.updateSounds(sounds);
  }, [sounds]);

  useEffect(() => {
    playerRef.current?.setSilenced(silenced);
  }, [silenced]);

  useEffect(() => {
    const player = playerRef.current;

    function unlockOnce(): void {
      player?.unlock();
      window.removeEventListener("pointerdown", unlockOnce);
      window.removeEventListener("keydown", unlockOnce);
    }

    window.addEventListener("pointerdown", unlockOnce);
    window.addEventListener("keydown", unlockOnce);

    return () => {
      window.removeEventListener("pointerdown", unlockOnce);
      window.removeEventListener("keydown", unlockOnce);
    };
  }, []);

  return (
    <AudioPlayerContext.Provider value={playerRef.current}>{children}</AudioPlayerContext.Provider>
  );
}

export function useAudioPlayer(): AudioPlayer {
  const player = useContext(AudioPlayerContext);

  if (player === null) {
    throw new Error("useAudioPlayer must be used within an AudioProvider.");
  }

  return player;
}
