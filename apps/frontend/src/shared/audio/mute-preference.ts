const STORAGE_KEY = "quiz-game.audio-muted";

/**
 * Persists the moderator/player's mute choice (MuteToggle.tsx) across page
 * reloads and new tabs — without this, muting would reset every time
 * AudioProvider remounted a fresh ThemeAudioPlayer. Unlike
 * session-persistence.ts's identity (deliberately per-tab via
 * sessionStorage), muting is a personal preference that should follow the
 * user everywhere, so this one stays in localStorage on purpose.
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
