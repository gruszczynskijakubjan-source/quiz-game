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

let constructedAudios: FakeAudio[] = [];

beforeEach(() => {
  constructedAudios = [];
  vi.stubGlobal(
    "Audio",
    class extends FakeAudio {
      public constructor(src?: string) {
        super(src);
        constructedAudios.push(this);
      }
    },
  );
});

afterEach(() => {
  vi.unstubAllGlobals();
});

describe("ThemeAudioPlayer", () => {
  it("plays nothing while silenced and picks the background back up afterwards", () => {
    const player = new ThemeAudioPlayer({
      buttonPress: "https://example.com/click.mp3",
      background: "https://example.com/loop.mp3",
    });
    player.setSilenced(true);
    player.unlock();
    player.play("buttonPress");

    expect(constructedAudios.map((audio) => audio.src)).not.toContain(
      "https://example.com/click.mp3",
    );
    expect(constructedAudios.map((audio) => audio.src)).not.toContain(
      "https://example.com/loop.mp3",
    );

    player.setSilenced(false);
    player.play("buttonPress");

    expect(constructedAudios.map((audio) => audio.src)).toContain("https://example.com/click.mp3");
    expect(constructedAudios.map((audio) => audio.src)).toContain("https://example.com/loop.mp3");
    expect(player.isMuted()).toBe(false);
  });

  it("does nothing when the theme has no URL configured for that event", () => {
    const player = new ThemeAudioPlayer({});

    player.unlock();
    player.play("buzzIn");

    // unlock() creates one priming Audio(); no background/event URL means no more.
    expect(constructedAudios).toHaveLength(1);
  });

  it("plays a cue asked for just before its sound pack arrived", () => {
    const player = new ThemeAudioPlayer({});
    player.unlock();

    player.play("gameIntro");
    player.updateSounds({ gameIntro: "https://example.com/intro.mp3" });

    expect(constructedAudios.some((audio) => audio.src === "https://example.com/intro.mp3")).toBe(
      true,
    );
  });

  it("keeps waiting through the empty set a theme switch passes through", () => {
    const player = new ThemeAudioPlayer({ buzzIn: "https://example.com/old-pack.mp3" });
    player.unlock();

    player.play("gameIntro");
    player.updateSounds({});
    player.updateSounds({ gameIntro: "https://example.com/intro.mp3" });

    expect(constructedAudios.some((audio) => audio.src === "https://example.com/intro.mp3")).toBe(
      true,
    );
  });

  it("drops a cue whose sound pack arrived too late to belong to it", () => {
    vi.useFakeTimers();
    const player = new ThemeAudioPlayer({});
    player.unlock();

    player.play("gameIntro");
    vi.advanceTimersByTime(10_000);
    player.updateSounds({ gameIntro: "https://example.com/intro.mp3" });

    expect(constructedAudios.some((audio) => audio.src === "https://example.com/intro.mp3")).toBe(
      false,
    );
    vi.useRealTimers();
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

  it("plays the configured URL for buttonPress", () => {
    const player = new ThemeAudioPlayer({ buttonPress: "https://example.com/click.mp3" });

    player.play("buttonPress");

    const played = constructedAudios.find((audio) => audio.src === "https://example.com/click.mp3");
    expect(played?.playCalls).toHaveLength(1);
  });

  it("plays nothing for buttonPress when the theme has no URL for it", () => {
    const player = new ThemeAudioPlayer({});

    player.play("buttonPress");

    expect(constructedAudios).toHaveLength(0);
  });

  it("plays nothing for buzzIn/correctAnswer/wrongAnswer when the theme has no URL for them", () => {
    const player = new ThemeAudioPlayer({});

    player.play("buzzIn");
    player.play("correctAnswer");
    player.play("wrongAnswer");

    expect(constructedAudios).toHaveLength(0);
  });
});
