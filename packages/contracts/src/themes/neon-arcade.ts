import type { Theme } from "../theme.js";

/**
 * Retro-gaming styled theme — near-black background, neon pink accent.
 * Matches the "Neonowa Arkada" mockup variant. Paired with an animated
 * 80s-synthwave page background (NeonArcadeBackground.tsx), special-cased
 * by this theme's id at its mount site (theme-provider.tsx) the same way
 * Wizarding Academy's MagicalEffectsOverlay is.
 */
export const NEON_ARCADE_THEME_ID = "neon-arcade" as const;

export const neonArcadeTheme: Theme = {
  id: NEON_ARCADE_THEME_ID,
  displayName: "Neon Arcade",
  colors: {
    background: "#0e0716",
    surface: "#140a20",
    ink: "#f4e9ff",
    inkMuted: "#9a7dc4",
    accent: "#ff2fb0",
    accentInk: "#140a20",
  },
  fonts: {
    display: "'Press Start 2P', monospace",
    body: "'Space Mono', monospace",
    mono: "'Space Mono', monospace",
  },
  sounds: {},
  buzzInAnimationId: "neonFlicker",
  buttonPressAnimationId: "neonFlicker",
  correctAnswerAnimationId: "neonFlash",
};
