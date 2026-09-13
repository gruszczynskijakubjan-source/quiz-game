import type { Variants } from "framer-motion";

/**
 * The Animation Preset Registry — the frontend half of a theme's
 * `buzzInAnimationId` (packages/contracts/src/theme.ts). Mirrors the Game
 * Mode View Registry pattern exactly (docs/18-frontend-component-architecture.md
 * §2): a theme names a preset by a string id, this registry resolves that id
 * to a real Framer Motion animation, and a *new* preset is added by calling
 * registerAnimationPreset once, in its own file — never by editing an
 * existing preset or this file's built-ins. This is the "room for custom
 * themes added in code later" the animation requirement asked for: a
 * community or future in-code theme can ship its own preset module that
 * self-registers on import, the same way a new game mode does.
 */

export interface AnimationPreset {
  readonly id: string;
  readonly displayName: string;
  /** Framer Motion variants for the element announcing "this player is answering". */
  readonly variants: Variants;
}

export class UnregisteredAnimationPresetError extends Error {
  public constructor(presetId: string) {
    super(`No animation preset registered for id "${presetId}".`);
  }
}

const registry = new Map<string, AnimationPreset>();

export function registerAnimationPreset(preset: AnimationPreset): void {
  registry.set(preset.id, preset);
}

/** Falls back to the default preset for an unrecognized id (see theme.ts's DEFAULT_BUZZ_IN_ANIMATION_ID doc comment) rather than throwing, so an old theme package never breaks the game. */
export function getAnimationPreset(presetId: string): AnimationPreset {
  const preset = registry.get(presetId);

  if (preset !== undefined) {
    return preset;
  }

  const fallback = registry.get(DEFAULT_ANIMATION_PRESET_ID);

  if (fallback === undefined) {
    throw new UnregisteredAnimationPresetError(presetId);
  }

  return fallback;
}

export function listAnimationPresets(): ReadonlyArray<AnimationPreset> {
  return Array.from(registry.values());
}

export const DEFAULT_ANIMATION_PRESET_ID = "pulse";

// --- Built-in presets ---------------------------------------------------

const PULSE_PEAK_SCALE = 1.05;
const PULSE_RESTING_SCALE = 0.9;
const PULSE_LOOP_DURATION_SECONDS = 0.9;

registerAnimationPreset({
  id: "pulse",
  displayName: "Pulse",
  variants: {
    initial: { opacity: 0, scale: PULSE_RESTING_SCALE },
    animate: {
      opacity: 1,
      scale: [1, PULSE_PEAK_SCALE, 1],
      transition: { scale: { repeat: Infinity, duration: PULSE_LOOP_DURATION_SECONDS } },
    },
    exit: { opacity: 0, scale: PULSE_RESTING_SCALE },
  },
});

const GLOW_PEAK_BRIGHTNESS = "brightness(1.6)";
const GLOW_RESTING_BRIGHTNESS = "brightness(1)";
const GLOW_LOOP_DURATION_SECONDS = 1.1;

registerAnimationPreset({
  id: "glow",
  displayName: "Glow",
  variants: {
    initial: { opacity: 0, filter: GLOW_RESTING_BRIGHTNESS },
    animate: {
      opacity: 1,
      filter: [GLOW_RESTING_BRIGHTNESS, GLOW_PEAK_BRIGHTNESS, GLOW_RESTING_BRIGHTNESS],
      transition: { filter: { repeat: Infinity, duration: GLOW_LOOP_DURATION_SECONDS } },
    },
    exit: { opacity: 0 },
  },
});

const SHAKE_OFFSET_PX = 4;
const SHAKE_LOOP_DURATION_SECONDS = 0.6;

registerAnimationPreset({
  id: "shake",
  displayName: "Shake",
  variants: {
    initial: { opacity: 0, x: 0 },
    animate: {
      opacity: 1,
      x: [0, -SHAKE_OFFSET_PX, SHAKE_OFFSET_PX, -SHAKE_OFFSET_PX, SHAKE_OFFSET_PX, 0],
      transition: { x: { repeat: Infinity, duration: SHAKE_LOOP_DURATION_SECONDS } },
    },
    exit: { opacity: 0 },
  },
});
