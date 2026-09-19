import { WIZARDING_ACADEMY_THEME_ID, type ThemeSoundTokens } from "@quiz-game/contracts";

export type SoundEventName = keyof ThemeSoundTokens;

const BACKGROUND_MUSIC_VOLUME = 0.35;
/** How much of the loop's start/end is faded in/out so the seam where it wraps back to the beginning isn't an audible jump cut. */
const BACKGROUND_LOOP_FADE_SECONDS = 2;
/** Caps the fade at half the track's length so a very short loop doesn't ask for more fade-in/fade-out than it has room for. */
const BACKGROUND_LOOP_FADE_MAX_DURATION_DIVISOR = 2;

const TONE_GAIN = 0.18;
const TONE_FADE_FLOOR_GAIN = 0.0001;

const CLICK_DURATION_SECONDS = 0.09;
const CLICK_FREQUENCY_HZ = 720;
const MAGIC_CLICK_FIRST_NOTE_HZ = 880;
const MAGIC_CLICK_SECOND_NOTE_HZ = 1320;
const MAGIC_CLICK_NOTE_FREQUENCIES_HZ = [MAGIC_CLICK_FIRST_NOTE_HZ, MAGIC_CLICK_SECOND_NOTE_HZ];
const MAGIC_CLICK_NOTE_GAP_SECONDS = 0.09;

const BUZZ_IN_FREQUENCY_HZ = 440;
const BUZZ_IN_DURATION_SECONDS = 0.12;

const CORRECT_ANSWER_FIRST_NOTE_HZ = 523.25;
const CORRECT_ANSWER_SECOND_NOTE_HZ = 659.25;
const CORRECT_ANSWER_THIRD_NOTE_HZ = 783.99;
const CORRECT_ANSWER_NOTE_FREQUENCIES_HZ = [
  CORRECT_ANSWER_FIRST_NOTE_HZ,
  CORRECT_ANSWER_SECOND_NOTE_HZ,
  CORRECT_ANSWER_THIRD_NOTE_HZ,
];
const CORRECT_ANSWER_NOTE_DURATION_SECONDS = 0.16;
const CORRECT_ANSWER_NOTE_GAP_SECONDS = 0.11;

const WRONG_ANSWER_FIRST_NOTE_HZ = 220;
const WRONG_ANSWER_SECOND_NOTE_HZ = 164.81;
const WRONG_ANSWER_NOTE_FREQUENCIES_HZ = [WRONG_ANSWER_FIRST_NOTE_HZ, WRONG_ANSWER_SECOND_NOTE_HZ];
const WRONG_ANSWER_NOTE_DURATION_SECONDS = 0.22;
const WRONG_ANSWER_NOTE_GAP_SECONDS = 0.14;

const BACKGROUND_DRONE_LOW_HZ = 220;
const BACKGROUND_DRONE_HIGH_HZ = 329.63;
const BACKGROUND_DRONE_FREQUENCIES_HZ = [BACKGROUND_DRONE_LOW_HZ, BACKGROUND_DRONE_HIGH_HZ];
const BACKGROUND_DRONE_GAIN = 0.05;
const BACKGROUND_DRONE_FADE_IN_SECONDS = 1.5;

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
 *
 * No built-in theme ships real audio files (copyright — see
 * wizarding-academy.ts's doc comment), so every event a theme hasn't
 * supplied a URL for gets a small synthesized tone via the Web Audio API
 * instead of staying silent, including a soft ambient drone standing in
 * for background music. This keeps every session audible out of the box
 * while a creator can still override any one of these with a real upload.
 */
export class ThemeAudioPlayer implements AudioPlayer {
  private readonly audioElementsByUrl = new Map<string, HTMLAudioElement>();
  private backgroundElement: HTMLAudioElement | null = null;
  private audioContext: AudioContext | null = null;
  private synthesizedBackgroundOscillators: OscillatorNode[] = [];
  private synthesizedBackgroundGain: GainNode | null = null;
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
      this.playSynthesizedFallback(eventName);
      return;
    }

    const element = this.elementFor(url);
    element.currentTime = 0;
    void element.play().catch(() => undefined);
  }

  public playBackgroundLoop(): void {
    if (this.muted) {
      return;
    }

    const url = this.sounds.background;

    if (url === undefined) {
      this.playSynthesizedBackgroundDrone();
      return;
    }

    if (this.backgroundElement !== null) {
      return;
    }

    const element = new Audio(url);
    element.loop = true;
    element.volume = BACKGROUND_MUSIC_VOLUME;
    element.addEventListener("timeupdate", this.applyBackgroundLoopFade);
    this.backgroundElement = element;
    void element.play().catch(() => undefined);
  }

  public stopBackgroundLoop(): void {
    if (this.backgroundElement !== null) {
      this.backgroundElement.pause();
      this.backgroundElement.removeEventListener("timeupdate", this.applyBackgroundLoopFade);
      this.backgroundElement = null;
    }

    this.stopSynthesizedBackgroundDrone();
  }

  /**
   * Ramps the background element's volume down as it nears the end of the
   * file and back up right after it wraps to the start, so `loop = true`'s
   * instantaneous jump back to time 0 isn't heard as an audible seam —
   * bound as a class property (not a method) so the same reference can be
   * passed to both addEventListener and removeEventListener.
   */
  private readonly applyBackgroundLoopFade = (): void => {
    const element = this.backgroundElement;

    if (element === null) {
      return;
    }

    const duration = element.duration;

    if (!Number.isFinite(duration) || duration <= 0) {
      return;
    }

    const fadeSeconds = Math.min(
      BACKGROUND_LOOP_FADE_SECONDS,
      duration / BACKGROUND_LOOP_FADE_MAX_DURATION_DIVISOR,
    );
    const currentTime = element.currentTime;

    let fadeFactor = 1;
    if (currentTime < fadeSeconds) {
      fadeFactor = currentTime / fadeSeconds;
    } else if (currentTime > duration - fadeSeconds) {
      fadeFactor = (duration - currentTime) / fadeSeconds;
    }

    element.volume = BACKGROUND_MUSIC_VOLUME * Math.max(0, Math.min(1, fadeFactor));
  };

  public setMuted(muted: boolean): void {
    this.muted = muted;

    if (muted) {
      this.backgroundElement?.pause();
      this.stopSynthesizedBackgroundDrone();
    } else {
      this.backgroundElement?.play().catch(() => undefined);
      this.playSynthesizedBackgroundDrone();
    }
  }

  public isMuted(): boolean {
    return this.muted;
  }

  /**
   * Every event a theme hasn't supplied a URL for falls back to a small,
   * distinct synthesized tone — a rising blip for buzzing in, an ascending
   * major triad for a correct answer, a descending pair for a wrong one,
   * and the button-press click/chime from before. "background" is excluded
   * since it's a loop, handled by playSynthesizedBackgroundDrone instead.
   */
  private playSynthesizedFallback(eventName: SoundEventName): void {
    switch (eventName) {
      case "buttonPress":
        this.playTone(
          this.isMagicClickStyle ? MAGIC_CLICK_NOTE_FREQUENCIES_HZ : [CLICK_FREQUENCY_HZ],
          this.isMagicClickStyle ? "triangle" : "square",
          CLICK_DURATION_SECONDS,
          MAGIC_CLICK_NOTE_GAP_SECONDS,
        );
        return;
      case "buzzIn":
        this.playTone([BUZZ_IN_FREQUENCY_HZ], "sine", BUZZ_IN_DURATION_SECONDS, 0);
        return;
      case "correctAnswer":
        this.playTone(
          CORRECT_ANSWER_NOTE_FREQUENCIES_HZ,
          "triangle",
          CORRECT_ANSWER_NOTE_DURATION_SECONDS,
          CORRECT_ANSWER_NOTE_GAP_SECONDS,
        );
        return;
      case "wrongAnswer":
        this.playTone(
          WRONG_ANSWER_NOTE_FREQUENCIES_HZ,
          "sawtooth",
          WRONG_ANSWER_NOTE_DURATION_SECONDS,
          WRONG_ANSWER_NOTE_GAP_SECONDS,
        );
        return;
      case "background":
        return;
    }
  }

  /** Plays a short sequence of notes via the Web Audio API — the shared mechanics behind every synthesized one-shot cue. */
  private playTone(
    frequenciesHz: ReadonlyArray<number>,
    waveform: OscillatorType,
    noteDurationSeconds: number,
    noteGapSeconds: number,
  ): void {
    const context = this.ensureAudioContext();

    if (context === null) {
      return;
    }

    frequenciesHz.forEach((frequencyHz, noteIndex) => {
      const startTime = context.currentTime + noteIndex * noteGapSeconds;
      const oscillator = context.createOscillator();
      const gainNode = context.createGain();

      oscillator.type = waveform;
      oscillator.frequency.value = frequencyHz;
      gainNode.gain.setValueAtTime(TONE_GAIN, startTime);
      gainNode.gain.exponentialRampToValueAtTime(
        TONE_FADE_FLOOR_GAIN,
        startTime + noteDurationSeconds,
      );

      oscillator.connect(gainNode);
      gainNode.connect(context.destination);
      oscillator.start(startTime);
      oscillator.stop(startTime + noteDurationSeconds);
    });
  }

  /**
   * The out-of-the-box "background music": a soft two-note drone that fades
   * in and runs continuously (oscillators don't need explicit looping —
   * they just keep generating signal until stopped), standing in for a
   * real ambient track no theme bundles.
   */
  private playSynthesizedBackgroundDrone(): void {
    if (this.synthesizedBackgroundOscillators.length > 0) {
      return;
    }

    const context = this.ensureAudioContext();

    if (context === null) {
      return;
    }

    const gainNode = context.createGain();
    gainNode.gain.setValueAtTime(0, context.currentTime);
    gainNode.gain.linearRampToValueAtTime(
      BACKGROUND_DRONE_GAIN,
      context.currentTime + BACKGROUND_DRONE_FADE_IN_SECONDS,
    );
    gainNode.connect(context.destination);

    this.synthesizedBackgroundGain = gainNode;
    this.synthesizedBackgroundOscillators = BACKGROUND_DRONE_FREQUENCIES_HZ.map((frequencyHz) => {
      const oscillator = context.createOscillator();
      oscillator.type = "sine";
      oscillator.frequency.value = frequencyHz;
      oscillator.connect(gainNode);
      oscillator.start();
      return oscillator;
    });
  }

  private stopSynthesizedBackgroundDrone(): void {
    if (this.synthesizedBackgroundOscillators.length === 0) {
      return;
    }

    for (const oscillator of this.synthesizedBackgroundOscillators) {
      oscillator.stop();
    }

    this.synthesizedBackgroundOscillators = [];
    this.synthesizedBackgroundGain = null;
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
