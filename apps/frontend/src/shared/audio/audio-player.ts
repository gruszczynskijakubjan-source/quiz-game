import { WIZARDING_ACADEMY_THEME_ID, type ThemeSoundTokens } from "@quiz-game/contracts";

export type SoundEventName = keyof ThemeSoundTokens;

const BACKGROUND_MUSIC_VOLUME = 0.35;

const CLICK_GAIN = 0.18;
const CLICK_FADE_FLOOR_GAIN = 0.0001;
const CLICK_DURATION_SECONDS = 0.09;
const CLICK_FREQUENCY_HZ = 720;
const MAGIC_CLICK_FIRST_NOTE_HZ = 880;
const MAGIC_CLICK_SECOND_NOTE_HZ = 1320;
const MAGIC_CLICK_NOTE_FREQUENCIES_HZ = [MAGIC_CLICK_FIRST_NOTE_HZ, MAGIC_CLICK_SECOND_NOTE_HZ];
const MAGIC_CLICK_NOTE_GAP_SECONDS = 0.09;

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
 *
 * The background track is split out from `play()` since it's the one
 * sound token that loops for the whole session rather than firing once
 * per event.
 */
export interface AudioPlayer {
  unlock(): void;
  play(eventName: SoundEventName): void;
  playBackgroundLoop(): void;
  stopBackgroundLoop(): void;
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
  private backgroundElement: HTMLAudioElement | null = null;
  private audioContext: AudioContext | null = null;
  private hasUnlocked = false;
  private muted = false;
  private isMagicClickStyle: boolean;

  public constructor(
    private sounds: ThemeSoundTokens,
    themeId?: string,
  ) {
    this.isMagicClickStyle = themeId === WIZARDING_ACADEMY_THEME_ID;
  }

  public updateSounds(sounds: ThemeSoundTokens): void {
    const backgroundChanged = sounds.background !== this.sounds.background;
    this.sounds = sounds;

    if (!backgroundChanged) {
      return;
    }

    this.stopBackgroundLoop();

    if (this.hasUnlocked) {
      this.playBackgroundLoop();
    }
  }

  public setThemeId(themeId: string): void {
    this.isMagicClickStyle = themeId === WIZARDING_ACADEMY_THEME_ID;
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

    this.playBackgroundLoop();
  }

  public play(eventName: SoundEventName): void {
    if (this.muted) {
      return;
    }

    const url = this.sounds[eventName];

    if (url === undefined) {
      if (eventName === "buttonPress") {
        this.playSynthesizedClick();
      }

      return;
    }

    const element = this.elementFor(url);
    element.currentTime = 0;
    void element.play().catch(() => undefined);
  }

  public playBackgroundLoop(): void {
    const url = this.sounds.background;

    if (url === undefined || this.muted || this.backgroundElement !== null) {
      return;
    }

    const element = new Audio(url);
    element.loop = true;
    element.volume = BACKGROUND_MUSIC_VOLUME;
    this.backgroundElement = element;
    void element.play().catch(() => undefined);
  }

  public stopBackgroundLoop(): void {
    if (this.backgroundElement === null) {
      return;
    }

    this.backgroundElement.pause();
    this.backgroundElement = null;
  }

  public setMuted(muted: boolean): void {
    this.muted = muted;

    if (muted) {
      this.backgroundElement?.pause();
    } else {
      this.backgroundElement?.play().catch(() => undefined);
    }
  }

  public isMuted(): boolean {
    return this.muted;
  }

  /**
   * The out-of-the-box "button press" sound: no theme ships one bundled
   * (copyright — see wizarding-academy.ts's doc comment), so rather than
   * staying silent until a creator uploads one, every press gets a tiny
   * synthesized tone via the Web Audio API — a plain click normally, a
   * two-note chime for the magic theme, matching its "magicBurst" press
   * animation.
   */
  private playSynthesizedClick(): void {
    const context = this.ensureAudioContext();

    if (context === null) {
      return;
    }

    const frequencies = this.isMagicClickStyle
      ? MAGIC_CLICK_NOTE_FREQUENCIES_HZ
      : [CLICK_FREQUENCY_HZ];

    frequencies.forEach((frequencyHz, noteIndex) => {
      const startTime = context.currentTime + noteIndex * MAGIC_CLICK_NOTE_GAP_SECONDS;
      const oscillator = context.createOscillator();
      const gainNode = context.createGain();

      oscillator.type = this.isMagicClickStyle ? "triangle" : "square";
      oscillator.frequency.value = frequencyHz;
      gainNode.gain.setValueAtTime(CLICK_GAIN, startTime);
      gainNode.gain.exponentialRampToValueAtTime(
        CLICK_FADE_FLOOR_GAIN,
        startTime + CLICK_DURATION_SECONDS,
      );

      oscillator.connect(gainNode);
      gainNode.connect(context.destination);
      oscillator.start(startTime);
      oscillator.stop(startTime + CLICK_DURATION_SECONDS);
    });
  }

  private ensureAudioContext(): AudioContext | null {
    if (typeof AudioContext === "undefined") {
      return null;
    }

    if (this.audioContext === null) {
      this.audioContext = new AudioContext();
    }

    return this.audioContext;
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
