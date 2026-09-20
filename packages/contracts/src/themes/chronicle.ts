import type { Theme } from "../theme.js";

/**
 * Fantasy-saga styled theme — parchment, gold, serif headings. Matches
 * the "Kroniki Królestw" mockup variant from the project's early visual
 * exploration. Paired with an old-map backdrop whose kingdom borders keep
 * being redrawn (ChronicleBackground.tsx), special-cased by this theme's id at its
 * mount site (theme-provider.tsx) the same way the other in-code scenes
 * are.
 */
export const CHRONICLE_THEME_ID = "chronicle" as const;

export const chronicleTheme: Theme = {
  id: CHRONICLE_THEME_ID,
  displayName: "Chronicle",
  colors: {
    background: "#efe4c8",
    surface: "#f4ead0",
    ink: "#3a2712",
    inkMuted: "#8a6f3e",
    accent: "#8a1f2b",
    accentInk: "#f4ead0",
  },
  fonts: {
    display: "'Cinzel', serif",
    body: "'Spectral', serif",
    mono: "'Spectral', serif",
  },
  sounds: {},
  buzzInAnimationId: "torchFlicker",
  buttonPressAnimationId: "torchFlicker",
  correctAnswerAnimationId: "goldenTriumph",
};
