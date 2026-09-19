import {
  DEFAULT_BUTTON_PRESS_ANIMATION_ID,
  DEFAULT_BUZZ_IN_ANIMATION_ID,
  DEFAULT_THEME_ID,
  type Theme,
} from "../theme.js";

/**
 * Ships as the default theme for every new quiz — see
 * docs/00-assumptions.md §3.6. Palette matches the "Sygnał Astra" mockup
 * variant: dark HUD console, cyan accent, monospace throughout.
 */
export const astraSignalTheme: Theme = {
  id: DEFAULT_THEME_ID,
  displayName: "Astra Signal",
  colors: {
    background: "#0a0f14",
    surface: "#0d1319",
    ink: "#dff5f2",
    inkMuted: "#5f8a8a",
    accent: "#38e1c7",
    accentInk: "#03211d",
  },
  fonts: {
    display: "'Space Mono', monospace",
    body: "'Space Mono', monospace",
    mono: "'Space Mono', monospace",
  },
  sounds: {},
  buzzInAnimationId: DEFAULT_BUZZ_IN_ANIMATION_ID,
  buttonPressAnimationId: DEFAULT_BUTTON_PRESS_ANIMATION_ID,
};
