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

const STEADY_FADE_DURATION_SECONDS = 0.2;

/**
 * Arrives and then holds still. Every other preset loops, which is right
 * for a banner that has to pull the eye across a busy screen — but on a
 * set where the same banner names whoever is on the spot for as long as
 * they are on it, a loop reads as flashing at the room rather than as
 * emphasis.
 */
registerAnimationPreset({
  id: "steady",
  displayName: "Steady",
  variants: {
    initial: { opacity: 0 },
    animate: { opacity: 1, transition: { duration: STEADY_FADE_DURATION_SECONDS } },
    exit: { opacity: 0 },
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

const SPARKLE_PEAK_SCALE = 1.08;
const SPARKLE_RESTING_SCALE = 0.85;
const SPARKLE_LOOP_DURATION_SECONDS = 1.3;
const SPARKLE_ROTATE_DEGREES = 3;
const SPARKLE_DIM_BRIGHTNESS = "brightness(1) saturate(1)";
const SPARKLE_PEAK_BRIGHTNESS = "brightness(1.5) saturate(1.4)";

/** A wand-flourish flicker — scale, a slight wobble, and a brightening glint — for magic-styled themes like Wizarding Academy. */
registerAnimationPreset({
  id: "sparkle",
  displayName: "Sparkle",
  variants: {
    initial: { opacity: 0, scale: SPARKLE_RESTING_SCALE, rotate: 0 },
    animate: {
      opacity: 1,
      scale: [1, SPARKLE_PEAK_SCALE, 1],
      rotate: [0, -SPARKLE_ROTATE_DEGREES, SPARKLE_ROTATE_DEGREES, 0],
      filter: [SPARKLE_DIM_BRIGHTNESS, SPARKLE_PEAK_BRIGHTNESS, SPARKLE_DIM_BRIGHTNESS],
      transition: {
        scale: { repeat: Infinity, duration: SPARKLE_LOOP_DURATION_SECONDS },
        rotate: { repeat: Infinity, duration: SPARKLE_LOOP_DURATION_SECONDS },
        filter: { repeat: Infinity, duration: SPARKLE_LOOP_DURATION_SECONDS },
      },
    },
    exit: { opacity: 0, scale: SPARKLE_RESTING_SCALE },
  },
});

const MAGIC_BURST_START_SCALE = 0.5;
const MAGIC_BURST_PEAK_SCALE = 1.6;
const MAGIC_BURST_END_SCALE = 2;
const MAGIC_BURST_PEAK_OPACITY = 0.85;
const MAGIC_BURST_DURATION_SECONDS = 0.6;

/**
 * A one-shot golden flash + outward ring, for "this button was just
 * pressed" flourishes (apps/frontend/src/shared/ui/PressFlourish.tsx)
 * rather than a looping indicator like the presets above — it plays once
 * and fades, matching how a press flourish mounts briefly then unmounts.
 */
registerAnimationPreset({
  id: "magicBurst",
  displayName: "Magic Burst",
  variants: {
    initial: { opacity: 0, scale: MAGIC_BURST_START_SCALE },
    animate: {
      opacity: [0, MAGIC_BURST_PEAK_OPACITY, 0],
      scale: [MAGIC_BURST_START_SCALE, MAGIC_BURST_PEAK_SCALE, MAGIC_BURST_END_SCALE],
      transition: { duration: MAGIC_BURST_DURATION_SECONDS, ease: "easeOut" },
    },
    exit: { opacity: 0 },
  },
});

// --- Per-theme buzz-in/button-press presets ------------------------------
// One bespoke pair per theme (packages/contracts/src/themes) beyond the
// generic built-ins above, so each theme reads as its own thing rather
// than several themes sharing the same shape recolored by --theme-accent.

const SIGNAL_PING_PEAK_SCALE = 1.12;
const SIGNAL_PING_LOOP_DURATION_SECONDS = 1;
const SIGNAL_PING_DIM_OPACITY = 0.4;

/** An expanding, fading ring — a radar/HUD ping — for Astra Signal. */
registerAnimationPreset({
  id: "signalPing",
  displayName: "Signal Ping",
  variants: {
    initial: { opacity: 0, scale: PULSE_RESTING_SCALE },
    animate: {
      opacity: [SIGNAL_PING_DIM_OPACITY, 1, SIGNAL_PING_DIM_OPACITY],
      scale: [1, SIGNAL_PING_PEAK_SCALE, 1],
      boxShadow: ["0 0 0 0 var(--theme-accent)", "0 0 0 8px transparent", "0 0 0 0 transparent"],
      transition: {
        repeat: Infinity,
        duration: SIGNAL_PING_LOOP_DURATION_SECONDS,
        ease: "easeOut",
      },
    },
    exit: { opacity: 0 },
  },
});

const NEON_FLICKER_LOOP_DURATION_SECONDS = 1.4;
const NEON_FLICKER_DIM_BRIGHTNESS = "brightness(0.8) saturate(1)";
const NEON_FLICKER_PEAK_BRIGHTNESS = "brightness(1.8) saturate(1.6)";
const NEON_FLICKER_STEP1_OPACITY = 0.3;
const NEON_FLICKER_STEP2_OPACITY = 0.5;
const NEON_FLICKER_STEP3_OPACITY = 0.7;

/** An erratic, buzzing-sign flicker for Neon Arcade — brightness stutters rather than a smooth loop. */
registerAnimationPreset({
  id: "neonFlicker",
  displayName: "Neon Flicker",
  variants: {
    initial: { opacity: 0 },
    animate: {
      opacity: [
        NEON_FLICKER_STEP1_OPACITY,
        1,
        NEON_FLICKER_STEP2_OPACITY,
        1,
        NEON_FLICKER_STEP3_OPACITY,
        1,
      ],
      filter: [
        NEON_FLICKER_DIM_BRIGHTNESS,
        NEON_FLICKER_PEAK_BRIGHTNESS,
        NEON_FLICKER_DIM_BRIGHTNESS,
        NEON_FLICKER_PEAK_BRIGHTNESS,
        NEON_FLICKER_DIM_BRIGHTNESS,
        NEON_FLICKER_PEAK_BRIGHTNESS,
      ],
      transition: {
        repeat: Infinity,
        duration: NEON_FLICKER_LOOP_DURATION_SECONDS,
        ease: "linear",
      },
    },
    exit: { opacity: 0 },
  },
});

const TORCH_FLICKER_LOOP_DURATION_SECONDS = 1.8;

/** A warm, uneven candlelight flicker for Chronicle. */
registerAnimationPreset({
  id: "torchFlicker",
  displayName: "Torch Flicker",
  variants: {
    initial: { opacity: 0, filter: GLOW_RESTING_BRIGHTNESS },
    animate: {
      opacity: 1,
      filter: [
        GLOW_RESTING_BRIGHTNESS,
        "brightness(1.3)",
        "brightness(0.95)",
        "brightness(1.4)",
        GLOW_RESTING_BRIGHTNESS,
      ],
      transition: {
        repeat: Infinity,
        duration: TORCH_FLICKER_LOOP_DURATION_SECONDS,
        ease: "easeInOut",
      },
    },
    exit: { opacity: 0 },
  },
});

const SCOREBOARD_PULSE_PEAK_SCALE = 1.1;
const SCOREBOARD_PULSE_LOOP_DURATION_SECONDS = 0.7;

/** A crisp double-pulse — a scoreboard number flipping — for Champions League. */
registerAnimationPreset({
  id: "scoreboardPulse",
  displayName: "Scoreboard Pulse",
  variants: {
    initial: { opacity: 0, scale: PULSE_RESTING_SCALE },
    animate: {
      opacity: 1,
      scale: [1, SCOREBOARD_PULSE_PEAK_SCALE, 1, SCOREBOARD_PULSE_PEAK_SCALE, 1],
      transition: {
        repeat: Infinity,
        duration: SCOREBOARD_PULSE_LOOP_DURATION_SECONDS,
        ease: "easeOut",
      },
    },
    exit: { opacity: 0, scale: PULSE_RESTING_SCALE },
  },
});

const LED_FLICKER_LOOP_DURATION_SECONDS = 0.5;
const LED_FLICKER_STEP1_OPACITY = 0.2;
const LED_FLICKER_STEP2_OPACITY = 0.4;

/** A bulb stuttering on/off — hard opacity steps, no easing — for the Familiada LED board. */
registerAnimationPreset({
  id: "ledFlicker",
  displayName: "LED Flicker",
  variants: {
    initial: { opacity: 0 },
    animate: {
      opacity: [0, 1, LED_FLICKER_STEP1_OPACITY, 1, LED_FLICKER_STEP2_OPACITY, 1],
      transition: { repeat: Infinity, duration: LED_FLICKER_LOOP_DURATION_SECONDS, ease: "linear" },
    },
    exit: { opacity: 0 },
  },
});

// --- Per-theme correct-answer celebrations -------------------------------
// One-shot bursts (theme.correctAnswerAnimationId), played by
// ScoreCelebrationEffect.tsx for every connected client whenever any
// player's score increases — the "someone just scored" moment every theme
// gets its own version of, the same way buzzIn/buttonPress already do.

const CONFETTI_BURST_START_SCALE = 0.4;
const CONFETTI_BURST_PEAK_SCALE = 1.4;
const CONFETTI_BURST_END_SCALE = 1.8;
const CONFETTI_BURST_PEAK_OPACITY = 0.9;
const CONFETTI_BURST_ROTATE_DEGREES = 25;
const CONFETTI_BURST_DURATION_SECONDS = 0.9;

/** The default celebration (and Champions League's) — an outward, tumbling burst. */
registerAnimationPreset({
  id: "confettiBurst",
  displayName: "Confetti Burst",
  variants: {
    initial: { opacity: 0, scale: CONFETTI_BURST_START_SCALE, rotate: 0 },
    animate: {
      opacity: [0, CONFETTI_BURST_PEAK_OPACITY, 0],
      scale: [CONFETTI_BURST_START_SCALE, CONFETTI_BURST_PEAK_SCALE, CONFETTI_BURST_END_SCALE],
      rotate: [0, CONFETTI_BURST_ROTATE_DEGREES, -CONFETTI_BURST_ROTATE_DEGREES],
      transition: { duration: CONFETTI_BURST_DURATION_SECONDS, ease: "easeOut" },
    },
    exit: { opacity: 0 },
  },
});

const SIGNAL_SURGE_START_SCALE = 0.6;
const SIGNAL_SURGE_PEAK_SCALE = 1.3;
const SIGNAL_SURGE_END_SCALE = 2.2;
const SIGNAL_SURGE_PEAK_OPACITY = 0.75;
const SIGNAL_SURGE_DURATION_SECONDS = 0.8;

/** A shockwave ring surging outward — Astra Signal's correct-answer cue. */
registerAnimationPreset({
  id: "signalSurge",
  displayName: "Signal Surge",
  variants: {
    initial: { opacity: 0, scale: SIGNAL_SURGE_START_SCALE },
    animate: {
      opacity: [0, SIGNAL_SURGE_PEAK_OPACITY, 0],
      scale: [SIGNAL_SURGE_START_SCALE, SIGNAL_SURGE_PEAK_SCALE, SIGNAL_SURGE_END_SCALE],
      transition: { duration: SIGNAL_SURGE_DURATION_SECONDS, ease: "easeOut" },
    },
    exit: { opacity: 0 },
  },
});

const NEON_FLASH_PEAK_OPACITY = 1;
const NEON_FLASH_START_SCALE = 0.8;
const NEON_FLASH_PEAK_SCALE = 1.15;
const NEON_FLASH_DURATION_SECONDS = 0.5;

/** A rapid strobe — "YOU WIN" arcade-screen energy — for Neon Arcade. */
registerAnimationPreset({
  id: "neonFlash",
  displayName: "Neon Flash",
  variants: {
    initial: { opacity: 0, scale: NEON_FLASH_START_SCALE },
    animate: {
      opacity: [0, NEON_FLASH_PEAK_OPACITY, 0, NEON_FLASH_PEAK_OPACITY, 0],
      scale: [
        NEON_FLASH_START_SCALE,
        NEON_FLASH_PEAK_SCALE,
        NEON_FLASH_PEAK_SCALE,
        NEON_FLASH_PEAK_SCALE,
        NEON_FLASH_PEAK_SCALE,
      ],
      transition: { duration: NEON_FLASH_DURATION_SECONDS, ease: "linear" },
    },
    exit: { opacity: 0 },
  },
});

const FLASHBULB_POP_PEAK_OPACITY = 1;
const FLASHBULB_POP_START_SCALE = 0.9;
const FLASHBULB_POP_PEAK_SCALE = 1.5;
const FLASHBULB_POP_DURATION_SECONDS = 0.45;

/** A bright, brief camera-flash pop — case cracked — for Cold Case Files. */
registerAnimationPreset({
  id: "flashbulbPop",
  displayName: "Flashbulb Pop",
  variants: {
    initial: { opacity: 0, scale: FLASHBULB_POP_START_SCALE },
    animate: {
      opacity: [0, FLASHBULB_POP_PEAK_OPACITY, 0],
      scale: [FLASHBULB_POP_START_SCALE, FLASHBULB_POP_PEAK_SCALE, FLASHBULB_POP_PEAK_SCALE],
      transition: { duration: FLASHBULB_POP_DURATION_SECONDS, ease: "easeOut" },
    },
    exit: { opacity: 0 },
  },
});

const GOLDEN_TRIUMPH_START_SCALE = 0.5;
const GOLDEN_TRIUMPH_PEAK_SCALE = 1.25;
const GOLDEN_TRIUMPH_END_SCALE = 1.6;
const GOLDEN_TRIUMPH_PEAK_OPACITY = 0.85;
const GOLDEN_TRIUMPH_ROTATE_DEGREES = 8;
const GOLDEN_TRIUMPH_DURATION_SECONDS = 1.1;

/** A slow, regal golden radiance — Chronicle's correct-answer cue. */
registerAnimationPreset({
  id: "goldenTriumph",
  displayName: "Golden Triumph",
  variants: {
    initial: { opacity: 0, scale: GOLDEN_TRIUMPH_START_SCALE, rotate: 0 },
    animate: {
      opacity: [0, GOLDEN_TRIUMPH_PEAK_OPACITY, 0],
      scale: [GOLDEN_TRIUMPH_START_SCALE, GOLDEN_TRIUMPH_PEAK_SCALE, GOLDEN_TRIUMPH_END_SCALE],
      rotate: [0, GOLDEN_TRIUMPH_ROTATE_DEGREES, 0],
      transition: { duration: GOLDEN_TRIUMPH_DURATION_SECONDS, ease: "easeOut" },
    },
    exit: { opacity: 0 },
  },
});

const ARCANE_CELEBRATION_START_SCALE = 0.4;
const ARCANE_CELEBRATION_PEAK_SCALE = 1.5;
const ARCANE_CELEBRATION_END_SCALE = 2.4;
const ARCANE_CELEBRATION_PEAK_OPACITY = 0.9;
const ARCANE_CELEBRATION_ROTATE_DEGREES = 40;
const ARCANE_CELEBRATION_DURATION_SECONDS = 1;

/** A bigger, spinning burst than buttonPress's magicBurst — Wizarding Academy's correct-answer cue. */
registerAnimationPreset({
  id: "arcaneCelebration",
  displayName: "Arcane Celebration",
  variants: {
    initial: { opacity: 0, scale: ARCANE_CELEBRATION_START_SCALE, rotate: 0 },
    animate: {
      opacity: [0, ARCANE_CELEBRATION_PEAK_OPACITY, 0],
      scale: [
        ARCANE_CELEBRATION_START_SCALE,
        ARCANE_CELEBRATION_PEAK_SCALE,
        ARCANE_CELEBRATION_END_SCALE,
      ],
      rotate: [0, ARCANE_CELEBRATION_ROTATE_DEGREES, -ARCANE_CELEBRATION_ROTATE_DEGREES],
      transition: { duration: ARCANE_CELEBRATION_DURATION_SECONDS, ease: "easeOut" },
    },
    exit: { opacity: 0 },
  },
});

const BOARD_LIGHT_UP_PEAK_OPACITY = 1;
const BOARD_LIGHT_UP_DIM_OPACITY = 0.3;
const BOARD_LIGHT_UP_START_SCALE = 0.85;
const BOARD_LIGHT_UP_PEAK_SCALE = 1.2;
const BOARD_LIGHT_UP_DURATION_SECONDS = 0.7;

/** Every bulb on the board lighting up at once, flickering before it holds — Familiada's correct-answer cue. */
registerAnimationPreset({
  id: "boardLightUp",
  displayName: "Board Light Up",
  variants: {
    initial: { opacity: 0, scale: BOARD_LIGHT_UP_START_SCALE },
    animate: {
      opacity: [
        0,
        BOARD_LIGHT_UP_PEAK_OPACITY,
        BOARD_LIGHT_UP_DIM_OPACITY,
        BOARD_LIGHT_UP_PEAK_OPACITY,
        0,
      ],
      scale: [
        BOARD_LIGHT_UP_START_SCALE,
        BOARD_LIGHT_UP_PEAK_SCALE,
        BOARD_LIGHT_UP_PEAK_SCALE,
        BOARD_LIGHT_UP_PEAK_SCALE,
        BOARD_LIGHT_UP_PEAK_SCALE,
      ],
      transition: { duration: BOARD_LIGHT_UP_DURATION_SECONDS, ease: "linear" },
    },
    exit: { opacity: 0 },
  },
});

// --- Toon City: a bounce, a pop and a checker flip -------------------------

/** Keyframe values for the Toon City presets, named so the shapes read at a glance. */
const TOON = {
  rest: 1,
  squashWide: 1.08,
  squashNarrow: 0.96,
  stretchShort: 0.93,
  stretchTall: 1.05,
  dropFromPx: -24,
  boingSeconds: 1.1,
  springStiffness: 420,
  springDamping: 14,
  fadeSeconds: 0.15,
  popStartScale: 0.6,
  popPeakScale: 1.2,
  popSeconds: 0.3,
  flipStartScale: 0.3,
  flipPeakScale: 1.1,
  flipEndScale: 1.3,
  flipTurnDegrees: 180,
  flipSeconds: 1,
  flipLandAt: 0.35,
  flipHoldUntil: 0.75,
} as const;

/** A cartoon bounce for whoever is answering: lands with a little squash, then breathes. */
registerAnimationPreset({
  id: "toonBoing",
  displayName: "Toon Bounce",
  variants: {
    initial: { opacity: 0, y: TOON.dropFromPx },
    animate: {
      opacity: 1,
      y: 0,
      scaleX: [TOON.rest, TOON.squashWide, TOON.squashNarrow, TOON.rest],
      scaleY: [TOON.rest, TOON.stretchShort, TOON.stretchTall, TOON.rest],
      transition: {
        y: { type: "spring", stiffness: TOON.springStiffness, damping: TOON.springDamping },
        opacity: { duration: TOON.fadeSeconds },
        scaleX: { repeat: Infinity, duration: TOON.boingSeconds, ease: "easeInOut" },
        scaleY: { repeat: Infinity, duration: TOON.boingSeconds, ease: "easeInOut" },
      },
    },
    exit: { opacity: 0 },
  },
});

/** A button press that pops: a quick bulge and back. */
registerAnimationPreset({
  id: "toonPop",
  displayName: "Toon Pop",
  variants: {
    initial: { opacity: 0, scale: TOON.popStartScale },
    animate: {
      opacity: [0, 1, 0],
      scale: [TOON.popStartScale, TOON.popPeakScale, TOON.rest],
      transition: { duration: TOON.popSeconds, ease: "easeOut" },
    },
    exit: { opacity: 0 },
  },
});

/**
 * Toon City's right-answer moment: a black-and-white checkerboard tile
 * (CheckerTile, drawn by ScoreCelebrationEffect) flips in, holds, and
 * grows away — the channel-ident move, not a comic explosion.
 */
registerAnimationPreset({
  id: "checkerFlip",
  displayName: "Checker Flip",
  variants: {
    initial: { opacity: 0, scale: TOON.flipStartScale, rotateY: TOON.flipTurnDegrees },
    animate: {
      opacity: [0, 1, 1, 0],
      scale: [TOON.flipStartScale, TOON.rest, TOON.flipPeakScale, TOON.flipEndScale],
      rotateY: [TOON.flipTurnDegrees, 0, 0, 0],
      transition: {
        duration: TOON.flipSeconds,
        ease: "easeOut",
        times: [0, TOON.flipLandAt, TOON.flipHoldUntil, 1],
      },
    },
    exit: { opacity: 0 },
  },
});

// --- Christmas Eve: a swinging bell and a lit star ---------------------------

const CHRISTMAS = {
  swingDegrees: 2.5,
  swingSeconds: 1.2,
  restingScale: 0.9,
  fadeSeconds: 0.2,
  starStartScale: 0.2,
  starPeakScale: 1.4,
  starEndScale: 1.8,
  starTurnDegrees: 72,
  starSeconds: 1.1,
} as const;

/** Swings from its top edge like a bell, for whoever is answering. */
registerAnimationPreset({
  id: "jingleSwing",
  displayName: "Jingle Swing",
  variants: {
    initial: { opacity: 0, scale: CHRISTMAS.restingScale, originY: 0 },
    animate: {
      opacity: 1,
      scale: 1,
      rotate: [0, CHRISTMAS.swingDegrees, 0, -CHRISTMAS.swingDegrees, 0],
      transition: {
        opacity: { duration: CHRISTMAS.fadeSeconds },
        rotate: { repeat: Infinity, duration: CHRISTMAS.swingSeconds, ease: "easeInOut" },
      },
    },
    exit: { opacity: 0, scale: CHRISTMAS.restingScale },
  },
});

/** Christmas Eve's right-answer moment: a glow that turns as it lights up and fades. */
registerAnimationPreset({
  id: "christmasStar",
  displayName: "Christmas Star",
  variants: {
    initial: { opacity: 0, scale: CHRISTMAS.starStartScale, rotate: 0 },
    animate: {
      opacity: [0, 1, 0],
      scale: [CHRISTMAS.starStartScale, CHRISTMAS.starPeakScale, CHRISTMAS.starEndScale],
      rotate: [0, CHRISTMAS.starTurnDegrees],
      transition: { duration: CHRISTMAS.starSeconds, ease: "easeOut" },
    },
    exit: { opacity: 0 },
  },
});
