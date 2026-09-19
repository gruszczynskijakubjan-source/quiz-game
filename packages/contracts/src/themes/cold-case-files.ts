import type { Theme } from "../theme.js";

/** Detective/noir styled theme — sepia, typewriter mono, italic serif for questions. Matches the "Akta Zaginionych" mockup variant. */

export const coldCaseFilesTheme: Theme = {
  id: "cold-case-files",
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
