import type { ThemeSoundTokens } from "@quiz-game/contracts";

export type SoundEventName = keyof ThemeSoundTokens;

/** How long a cue asked for before its sound pack loaded may still be played once it arrives. */
const PENDING_EVENT_MAX_AGE_MS = 4000;

const BACKGROUND_MUSIC_VOLUME = 0.35;
/** How much of the loop's start/end is faded in/out so the seam where it wraps back to the beginning isn't an audible jump cut. */
const BACKGROUND_LOOP_FADE_SECONDS = 2;
/** Caps the fade at half the track's length so a very short loop doesn't ask for more fade-in/fade-out than it has room for. */
const BACKGROUND_LOOP_FADE_MAX_DURATION_DIVISOR = 2;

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
  /**
   * Holds every sound back while something else needs the room's ears —
   * guess-the-music's fragment. Separate from mute, which is the player's
   * own choice and is remembered; this is the game's, and is not.
   */
  setSilenced(silenced: boolean): void;
}

/**
 * Plays theme-supplied sound URLs (packages/contracts/src/theme.ts's
 * `sounds` tokens) through plain HTMLAudioElements. Adding a new playable
 * event is additive by construction: add the optional field to
 * ThemeSoundTokens, then call `player.play("thatEventName")` at the call
 * site — this class needs no changes, since it already plays whatever key
 * of ThemeSoundTokens it's asked for.
 *
 * An event a theme hasn't supplied a URL for simply stays silent — no
 * synthesized placeholder tone. Every built-in theme (packages/contracts/src/themes)
 * ships real background/buttonPress audio; a theme that doesn't cover an
 * event (or a custom quiz's own theme with no audio at all) just has no
 * sound for it.
 */
export class ThemeAudioPlayer implements AudioPlayer {
  private readonly audioElementsByUrl = new Map<string, HTMLAudioElement>();
  private backgroundElement: HTMLAudioElement | null = null;
  private hasUnlocked = false;
  private muted = false;
  private silenced = false;

  private pendingEvent: { eventName: SoundEventName; requestedAtMs: number } | null = null;

  public constructor(private sounds: ThemeSoundTokens) {}

  public updateSounds(sounds: ThemeSoundTokens): void {
    this.playPendingEventIfStillFresh(sounds);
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

  private playPendingEventIfStillFresh(sounds: ThemeSoundTokens): void {
    const pending = this.pendingEvent;

    if (pending === null) {
      return;
    }

    // Late is fine; much later is not — a sting arriving after the moment
    // it belonged to is worse than none.
    if (Date.now() - pending.requestedAtMs > PENDING_EVENT_MAX_AGE_MS) {
      this.pendingEvent = null;
      return;
    }

    // A theme switch passes through an empty set of sounds on its way to
    // the new pack (the old pack is cleared before the new one resolves),
    // so a cue still missing here may yet arrive — keep waiting for it.
    if (sounds[pending.eventName] === undefined) {
      return;
    }

    this.pendingEvent = null;
    this.sounds = sounds;
    this.play(pending.eventName);
  }

  public play(eventName: SoundEventName): void {
    if (this.muted || this.silenced) {
      return;
    }

    const url = this.sounds[eventName];

    if (url === undefined) {
      // Sound packs load lazily, so the cue that opens a mode can be asked
      // for a moment before that mode's pack has arrived. Hold on to it
      // briefly rather than dropping it — updateSounds plays it if the
      // pack lands in time.
      this.pendingEvent = { eventName, requestedAtMs: Date.now() };
      return;
    }

    const element = this.elementFor(url);
    element.currentTime = 0;
    void element.play().catch(() => undefined);
  }

  public playBackgroundLoop(): void {
    if (this.muted || this.silenced) {
      return;
    }

    const url = this.sounds.background;

    if (url === undefined) {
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
    } else if (!this.silenced) {
      this.backgroundElement?.play().catch(() => undefined);
    }
  }

  public setSilenced(silenced: boolean): void {
    if (this.silenced === silenced) {
      return;
    }

    this.silenced = silenced;
    this.pendingEvent = null;

    if (silenced) {
      this.backgroundElement?.pause();
      return;
    }

    if (this.muted || !this.hasUnlocked) {
      return;
    }

    if (this.backgroundElement === null) {
      this.playBackgroundLoop();
    } else {
      this.backgroundElement.play().catch(() => undefined);
    }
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
