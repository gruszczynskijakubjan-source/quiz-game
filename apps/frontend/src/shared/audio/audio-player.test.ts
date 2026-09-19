import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { ThemeAudioPlayer } from "./audio-player.js";

/**
 * Stubs the global Audio constructor rather than relying on jsdom's real
 * (unimplemented) HTMLMediaElement.play — this tests ThemeAudioPlayer's own
 * logic (URL resolution, mute gating, element reuse), not the browser.
 */
class FakeAudio {
  public currentTime = 0;
  public volume = 1;
  public readonly playCalls: number[] = [];

  public constructor(public readonly src?: string) {}

  public play(): Promise<void> {
    this.playCalls.push(this.currentTime);
    return Promise.resolve();
  }

  public pause(): void {}

  public addEventListener(): void {}

  public removeEventListener(): void {}
}

/** Stubs the global AudioContext to test playSynthesizedClick's oscillator/gain wiring without a real audio device. */
class FakeOscillator {
  public type = "sine";
  public readonly frequency = { value: 0 };
  public readonly startCalls: number[] = [];
  public readonly stopCalls: number[] = [];

  public connect(): void {}

  public start(when: number): void {
    this.startCalls.push(when);
  }

  public stop(when: number): void {
    this.stopCalls.push(when);
  }
}

class FakeGainNode {
  public readonly gain = {
    setValueAtTime: vi.fn(),
    exponentialRampToValueAtTime: vi.fn(),
    linearRampToValueAtTime: vi.fn(),
  };

  public connect(): void {}
}

class FakeAudioContext {
  public readonly currentTime = 0;
  public readonly createdOscillators: FakeOscillator[] = [];

  public createOscillator(): FakeOscillator {
    const oscillator = new FakeOscillator();
    this.createdOscillators.push(oscillator);
    return oscillator;
  }

  public createGain(): FakeGainNode {
    return new FakeGainNode();
  }

  public get destination(): Record<string, never> {
    return {};
  }
}

let constructedAudios: FakeAudio[] = [];
let constructedAudioContexts: FakeAudioContext[] = [];

beforeEach(() => {
  constructedAudios = [];
  constructedAudioContexts = [];
  vi.stubGlobal(
    "Audio",
    class extends FakeAudio {
      public constructor(src?: string) {
        super(src);
        constructedAudios.push(this);
      }
    },
  );
  vi.stubGlobal(
    "AudioContext",
    class extends FakeAudioContext {
      public constructor() {
        super();
        constructedAudioContexts.push(this);
      }
    },
  );
});

afterEach(() => {
  vi.unstubAllGlobals();
});

describe("ThemeAudioPlayer", () => {
  it("does nothing when the theme has no URL configured for that event", () => {
    const player = new ThemeAudioPlayer({});

    player.unlock();
    player.play("buzzIn");

    // unlock() creates one priming Audio(); play() with no configured URL creates none more.
    expect(constructedAudios).toHaveLength(1);
  });

  it("plays the configured URL for a sound event", () => {
    const player = new ThemeAudioPlayer({ buzzIn: "https://example.com/buzz.mp3" });

    player.play("buzzIn");

    const played = constructedAudios.find((audio) => audio.src === "https://example.com/buzz.mp3");
    expect(played?.playCalls).toHaveLength(1);
  });

  it("reuses the same element for repeated plays of the same URL", () => {
    const player = new ThemeAudioPlayer({ buzzIn: "https://example.com/buzz.mp3" });

    player.play("buzzIn");
    player.play("buzzIn");

    const matching = constructedAudios.filter(
      (audio) => audio.src === "https://example.com/buzz.mp3",
    );
    expect(matching).toHaveLength(1);
    expect(matching[0]?.playCalls).toHaveLength(2);
  });

  it("does not play anything while muted", () => {
    const player = new ThemeAudioPlayer({ buzzIn: "https://example.com/buzz.mp3" });
    player.setMuted(true);

    player.play("buzzIn");

    const played = constructedAudios.find((audio) => audio.src === "https://example.com/buzz.mp3");
    expect(played).toBeUndefined();
  });

  it("isMuted reflects the last setMuted call", () => {
    const player = new ThemeAudioPlayer({});

    expect(player.isMuted()).toBe(false);
    player.setMuted(true);
    expect(player.isMuted()).toBe(true);
  });

  it("updateSounds changes which URL a subsequent play resolves to", () => {
    const player = new ThemeAudioPlayer({ buzzIn: "https://example.com/old.mp3" });
    player.updateSounds({ buzzIn: "https://example.com/new.mp3" });

    player.play("buzzIn");

    expect(constructedAudios.some((audio) => audio.src === "https://example.com/new.mp3")).toBe(
      true,
    );
    expect(constructedAudios.some((audio) => audio.src === "https://example.com/old.mp3")).toBe(
      false,
    );
  });

  it("a new sound event is playable with no ThemeAudioPlayer code changes, given a theme URL for it", () => {
    const player = new ThemeAudioPlayer({ correctAnswer: "https://example.com/correct.mp3" });

    player.play("correctAnswer");

    expect(constructedAudios.some((audio) => audio.src === "https://example.com/correct.mp3")).toBe(
      true,
    );
  });

  it("starts the background loop once unlocked", () => {
    const player = new ThemeAudioPlayer({ background: "https://example.com/loop.mp3" });

    player.unlock();

    const looped = constructedAudios.find((audio) => audio.src === "https://example.com/loop.mp3");
    expect(looped?.playCalls).toHaveLength(1);
  });

  it("does not start a second background element while one is already looping", () => {
    const player = new ThemeAudioPlayer({ background: "https://example.com/loop.mp3" });

    player.unlock();
    player.playBackgroundLoop();

    const matching = constructedAudios.filter(
      (audio) => audio.src === "https://example.com/loop.mp3",
    );
    expect(matching).toHaveLength(1);
  });

  it("switches the background track when updateSounds changes it while unlocked", () => {
    const player = new ThemeAudioPlayer({ background: "https://example.com/old-loop.mp3" });
    player.unlock();

    player.updateSounds({ background: "https://example.com/new-loop.mp3" });

    expect(
      constructedAudios.some((audio) => audio.src === "https://example.com/new-loop.mp3"),
    ).toBe(true);
  });

  it("stops the background loop entirely when updateSounds removes it", () => {
    const player = new ThemeAudioPlayer({ background: "https://example.com/loop.mp3" });
    player.unlock();

    player.updateSounds({});
    player.setMuted(false);

    // No new element should be constructed for a background that no longer exists.
    const countAfterRemoval = constructedAudios.filter(
      (audio) => audio.src === "https://example.com/loop.mp3",
    ).length;
    expect(countAfterRemoval).toBe(1);
  });

  it("does not start the background loop while muted", () => {
    const player = new ThemeAudioPlayer({ background: "https://example.com/loop.mp3" });
    player.setMuted(true);

    player.unlock();

    expect(constructedAudios.some((audio) => audio.src === "https://example.com/loop.mp3")).toBe(
      false,
    );
  });

  it("plays the configured URL for buttonPress instead of synthesizing a click", () => {
    const player = new ThemeAudioPlayer({ buttonPress: "https://example.com/click.mp3" });

    player.play("buttonPress");

    const played = constructedAudios.find((audio) => audio.src === "https://example.com/click.mp3");
    expect(played?.playCalls).toHaveLength(1);
    expect(constructedAudioContexts).toHaveLength(0);
  });

  it("synthesizes a single-note click for a default-styled theme with no buttonPress URL", () => {
    const player = new ThemeAudioPlayer({});

    player.play("buttonPress");

    expect(constructedAudioContexts).toHaveLength(1);
    expect(constructedAudioContexts[0]?.createdOscillators).toHaveLength(1);
  });

  it("synthesizes a two-note chime for the Wizarding Academy theme with no buttonPress URL", () => {
    const player = new ThemeAudioPlayer({}, "wizarding-academy");

    player.play("buttonPress");

    expect(constructedAudioContexts).toHaveLength(1);
    expect(constructedAudioContexts[0]?.createdOscillators).toHaveLength(2);
  });

  it("reuses the same AudioContext across repeated synthesized clicks", () => {
    const player = new ThemeAudioPlayer({});

    player.play("buttonPress");
    player.play("buttonPress");

    expect(constructedAudioContexts).toHaveLength(1);
  });

  it("does not synthesize a click while muted", () => {
    const player = new ThemeAudioPlayer({});
    player.setMuted(true);

    player.play("buttonPress");

    expect(constructedAudioContexts).toHaveLength(0);
  });

  it("switches click style when setThemeId changes the theme", () => {
    const player = new ThemeAudioPlayer({});
    player.setThemeId("wizarding-academy");

    player.play("buttonPress");

    expect(constructedAudioContexts[0]?.createdOscillators).toHaveLength(2);
  });

  it("synthesizes a tone for buzzIn when the theme has no URL for it", () => {
    const player = new ThemeAudioPlayer({});

    player.play("buzzIn");

    expect(constructedAudioContexts[0]?.createdOscillators).toHaveLength(1);
  });

  it("synthesizes a three-note chime for a correct answer when the theme has no URL for it", () => {
    const player = new ThemeAudioPlayer({});

    player.play("correctAnswer");

    expect(constructedAudioContexts[0]?.createdOscillators).toHaveLength(3);
  });

  it("synthesizes a two-note tone for a wrong answer when the theme has no URL for it", () => {
    const player = new ThemeAudioPlayer({});

    player.play("wrongAnswer");

    expect(constructedAudioContexts[0]?.createdOscillators).toHaveLength(2);
  });

  it("plays the configured URL for correctAnswer instead of synthesizing a tone", () => {
    const player = new ThemeAudioPlayer({ correctAnswer: "https://example.com/correct.mp3" });

    player.play("correctAnswer");

    expect(constructedAudioContexts).toHaveLength(0);
  });

  it("starts a synthesized background drone once unlocked, given no background URL", () => {
    const player = new ThemeAudioPlayer({});

    player.unlock();

    expect(constructedAudioContexts).toHaveLength(1);
    expect(constructedAudioContexts[0]?.createdOscillators.length).toBeGreaterThan(0);
  });

  it("does not start a synthesized background drone while muted", () => {
    const player = new ThemeAudioPlayer({});
    player.setMuted(true);

    player.unlock();

    expect(constructedAudioContexts).toHaveLength(0);
  });

  it("stops the synthesized background drone's oscillators when stopBackgroundLoop is called", () => {
    const player = new ThemeAudioPlayer({});
    player.unlock();
    const oscillators = constructedAudioContexts[0]?.createdOscillators ?? [];

    player.stopBackgroundLoop();

    expect(oscillators.every((oscillator) => oscillator.stopCalls.length === 1)).toBe(true);
  });

  it("does not double-start the synthesized drone if playBackgroundLoop is called again", () => {
    const player = new ThemeAudioPlayer({});
    player.unlock();
    player.playBackgroundLoop();

    expect(constructedAudioContexts).toHaveLength(1);
  });
});
