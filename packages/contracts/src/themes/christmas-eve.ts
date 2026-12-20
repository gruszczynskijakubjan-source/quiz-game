import type { Theme } from "../theme.js";

/**
 * A Christmas theme: a snowy village on Christmas Eve, deep night blue
 * with spruce-green cards, warm cream lettering and candle gold. Its scene
 * is ChristmasEveBackground.tsx; the red buttons and snow-capped cards
 * live in theme-tokens.css under its id, and its audio in
 * apps/frontend/src/theme/sound-packs/christmas-eve.ts.
 */
export const CHRISTMAS_EVE_THEME_ID = "christmas-eve" as const;

export const christmasEveTheme: Theme = {
  id: CHRISTMAS_EVE_THEME_ID,
  displayName: "Christmas Eve",
  colors: {
    background: "#0b1a30",
    surface: "#12352d",
    ink: "#fbf3e2",
    inkMuted: "#a9c4b8",
    accent: "#f4c95d",
    accentInk: "#2b1a05",
  },
  fonts: {
    display: "'Playfair Display', serif",
    body: "'Nunito', sans-serif",
    mono: "'Nunito', sans-serif",
  },
  sounds: {},
  buzzInAnimationId: "jingleSwing",
  buttonPressAnimationId: "magicBurst",
  correctAnswerAnimationId: "christmasStar",
};
