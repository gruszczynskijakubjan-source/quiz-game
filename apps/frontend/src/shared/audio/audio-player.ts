import type { ThemeSoundTokens } from "@quiz-game/contracts";

export type SoundEventName = keyof ThemeSoundTokens;

/**
 * The audio strategy for "in case someone turns something on": browsers
 * block audio playback until the page has seen a real user gesture
 * (autoplay policy), so this interface separates "arm audio for this tab"
 * (unlock, called once from a gesture handler) from "play a specific
 * sound" (called from anywhere, safe to call before unlock — it just
 * no-ops). Depending on this interface rather than a concrete class is
 * what lets a future implementation (e.g. Web Audio API mixing, spatial
 * audio) swap in without touching any call site — Dependency Inversion,
 * per docs/00-assumptions.md §2.2's SOLID requirement.
 */
export interface AudioPlayer {
  unlock(): void;
  play(eventName: SoundEventName): void;
  setMuted(muted: boolean): void;
  isMuted(): boolean;
}

/**
 * Plays theme-supplied sound URLs (packages/contracts/src/theme.ts's
 * `sounds` tokens) through plain HTMLAudioElements. Adding a new playable
 * event is additive by construction: add the optional field to
 * ThemeSoundTokens, then call `player.play("thatEventName")` at the call
 * site — this class needs no changes, since it already plays whatever key
 * of ThemeSoundTokens it's asked for.
 */
export class ThemeAudioPlayer implements AudioPlayer {
  private readonly audioElementsByUrl = new Map<string, HTMLAudioElement>();
  private hasUnlocked = false;
  private muted = false;

  public constructor(private sounds: ThemeSoundTokens) {}

  public updateSounds(sounds: ThemeSoundTokens): void {
    this.sounds = sounds;
  }

  public unlock(): void {
    if (this.hasUnlocked) {
      return;
    }

    this.hasUnlocked = true;

    // A silent, momentary play-then-pause inside the gesture handler is
    // enough to satisfy most browsers' autoplay policy for the rest of the
    // page's lifetime — failures here are expected (no sounds configured
    // yet) and are deliberately swallowed, not logged as errors.
    const primer = new Audio();
    primer.volume = 0;
    primer
      .play()
      .catch(() => undefined)
      .finally(() => primer.pause());
  }

  public play(eventName: SoundEventName): void {
    if (this.muted) {
      return;
    }

    const url = this.sounds[eventName];

    if (url === undefined) {
      return;
    }

    const element = this.elementFor(url);
    element.currentTime = 0;
    void element.play().catch(() => undefined);
  }

  public setMuted(muted: boolean): void {
    this.muted = muted;
  }

  public isMuted(): boolean {
    return this.muted;
  }

  private elementFor(url: string): HTMLAudioElement {
    const existing = this.audioElementsByUrl.get(url);

    if (existing !== undefined) {
      return existing;
    }

    const created = new Audio(url);
    this.audioElementsByUrl.set(url, created);
    return created;
  }
}
