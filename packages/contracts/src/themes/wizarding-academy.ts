import type { Theme } from "../theme.js";

/**
 * A magical-school-styled theme — candlelit stone, old gold, enchanted
 * parchment — paired with the "sparkle" buzz-in animation and the
 * "magicBurst" button-press animation (both in
 * apps/frontend/src/theme/animation-presets.ts), plus the dedicated
 * MagicalEffectsOverlay (apps/frontend/src/theme/MagicalEffectsOverlay.tsx),
 * HourglassTimer, and magic-styled PictureReveal transitions, all
 * special-cased by this theme's id at their point of use — the "room for
 * future custom in-code themes" docs/00-assumptions.md §3.6 asked for, since
 * these effects are richer than the flat Theme schema can express on its
 * own.
 */
export const WIZARDING_ACADEMY_THEME_ID = "wizarding-academy" as const;

export const wizardingAcademyTheme: Theme = {
  id: WIZARDING_ACADEMY_THEME_ID,
  displayName: "Wizarding Academy",
  colors: {
    background: "#0d0a1a",
    surface: "#1a1410",
    ink: "#f0e6d2",
    inkMuted: "#a08a5c",
    accent: "#d4af37",
    accentInk: "#1a1410",
  },
  fonts: {
    display: "'Cinzel', serif",
    body: "'Spectral', serif",
    mono: "'Courier Prime', monospace",
  },
  sounds: {},
  buzzInAnimationId: "sparkle",
  buttonPressAnimationId: "magicBurst",
};
