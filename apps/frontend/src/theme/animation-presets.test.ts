import { describe, expect, it } from "vitest";
import {
  DEFAULT_ANIMATION_PRESET_ID,
  getAnimationPreset,
  listAnimationPresets,
  registerAnimationPreset,
} from "./animation-presets.js";

describe("animation preset registry", () => {
  it("resolves a registered built-in preset by id", () => {
    const preset = getAnimationPreset("glow");

    expect(preset.id).toBe("glow");
  });

  it("falls back to the default preset for an unrecognized id instead of throwing", () => {
    const preset = getAnimationPreset("does-not-exist");

    expect(preset.id).toBe(DEFAULT_ANIMATION_PRESET_ID);
  });

  it("lists every registered preset, including the three built-ins", () => {
    const presets = listAnimationPresets();

    expect(presets.map((preset) => preset.id)).toEqual(
      expect.arrayContaining(["pulse", "glow", "shake"]),
    );
  });

  it("a new preset can be registered in code without touching the registry module", () => {
    registerAnimationPreset({ id: "test-only-preset", displayName: "Test", variants: {} });

    expect(getAnimationPreset("test-only-preset").id).toBe("test-only-preset");
  });
});
