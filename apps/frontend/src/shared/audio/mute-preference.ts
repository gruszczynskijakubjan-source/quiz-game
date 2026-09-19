const STORAGE_KEY = "quiz-game.audio-muted";

/**
 * Persists the moderator/player's mute choice (MuteToggle.tsx) across page
 * reloads and rejoining, the same localStorage-backed pattern
 * session-persistence.ts uses for identity — without this, muting would
 * reset every time AudioProvider remounted a fresh ThemeAudioPlayer.
 */
export function loadMutePreference(): boolean {
  if (typeof window === "undefined") {
    return false;
  }

  return window.localStorage.getItem(STORAGE_KEY) === "true";
}

export function saveMutePreference(muted: boolean): void {
  if (typeof window === "undefined") {
    return;
  }

  window.localStorage.setItem(STORAGE_KEY, String(muted));
}
