import type { Theme } from "../theme.js";

/**
 * Detective/noir styled theme — sepia, typewriter mono, italic serif for
 * questions. Matches the "Akta Zaginionych" mockup variant. Paired with a
 * detective's-office backdrop (ColdCaseBackground.tsx), special-cased by
 * this theme's id at its mount site (theme-provider.tsx) the same way
 * Neon Arcade's synthwave scene is.
 */
export const COLD_CASE_FILES_THEME_ID = "cold-case-files" as const;

export const coldCaseFilesTheme: Theme = {
  id: COLD_CASE_FILES_THEME_ID,
  displayName: "Cold Case Files",
  colors: {
    background: "#1a1712",
    surface: "#211c15",
    ink: "#e9dfc6",
    inkMuted: "#8a7c5c",
    accent: "#c99a3a",
    accentInk: "#1a1712",
  },
  fonts: {
    display: "'Playfair Display', serif",
    body: "'Courier Prime', monospace",
    mono: "'Courier Prime', monospace",
  },
  sounds: {},
  buzzInAnimationId: "glow",
  buttonPressAnimationId: "glow",
  correctAnswerAnimationId: "flashbulbPop",
};
