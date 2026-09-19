import type { Theme } from "../theme.js";

/**
 * Modeled on the real TVP Familiada scoreboard: a deep violet/magenta
 * studio frame around a near-black LED dot-matrix panel, its answers lit
 * in a warm yellow-green glow. VT323 (a pixel/LED-style monospace, loaded
 * in index.html alongside the app's other Google Fonts) stands in for the
 * board's actual dot-matrix digits. Not tied to the "familiada" game mode
 * in code — like every built-in theme, it's just one more option in
 * BUILT_IN_THEMES — but it's the natural pairing for that mode's demo
 * quiz (see themed-demo-quizzes.ts on the frontend).
 */
export const FAMILIADA_CLASSIC_THEME_ID = "familiada-classic" as const;

export const familiadaClassicTheme: Theme = {
  id: FAMILIADA_CLASSIC_THEME_ID,
  displayName: "Familiada",
  colors: {
    background: "#170a2e",
    surface: "#0a0612",
    ink: "#d4f04d",
    inkMuted: "#5a6b3a",
    accent: "#c026d3",
    accentInk: "#0a0612",
  },
  fonts: {
    display: "'VT323', monospace",
    body: "'Space Mono', monospace",
    mono: "'VT323', monospace",
  },
  sounds: {},
  buzzInAnimationId: "ledFlicker",
  buttonPressAnimationId: "ledFlicker",
  correctAnswerAnimationId: "boardLightUp",
};
