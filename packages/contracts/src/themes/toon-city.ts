import type { Theme } from "../theme.js";

/**
 * A cartoon-channel theme in the clean, flat style of mid-2000s cartoon TV
 * idents — the era of the cartoon city: a bright sky over a flat-coloured
 * town outlined in black, a black-and-white checkerboard as the signature
 * motif, chunky blocky lettering, and white cards framed in black. Aimed at
 * teens rather than small children, so it stays calm and graphic instead
 * of busy. Its scene is ToonCityBackground.tsx; extra styling for cards,
 * buttons and the top bar lives in theme-tokens.css under its id.
 */
export const TOON_CITY_THEME_ID = "toon-city" as const;

export const toonCityTheme: Theme = {
  id: TOON_CITY_THEME_ID,
  displayName: "Toon City",
  colors: {
    background: "#bfe6ff",
    surface: "#ffffff",
    ink: "#111111",
    inkMuted: "#5b6574",
    accent: "#d4006a",
    accentInk: "#ffffff",
  },
  fonts: {
    display: "'Archivo Black', 'Arial Black', sans-serif",
    body: "'Nunito', sans-serif",
    mono: "'Nunito', sans-serif",
  },
  sounds: {},
  buzzInAnimationId: "toonBoing",
  buttonPressAnimationId: "toonPop",
  correctAnswerAnimationId: "checkerFlip",
};
