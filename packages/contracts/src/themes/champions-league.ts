import type { Theme } from "../theme.js";

/**
 * Sports/e-sports styled theme — navy with an amber scoreboard accent.
 * Matches the "Liga Mistrzów" mockup variant. Paired with a night-match
 * backdrop (ChampionsLeagueBackground.tsx), special-cased by this theme's
 * id at its mount site (theme-provider.tsx) the same way the other
 * in-code scenes are.
 */
export const CHAMPIONS_LEAGUE_THEME_ID = "champions-league" as const;

export const championsLeagueTheme: Theme = {
  id: CHAMPIONS_LEAGUE_THEME_ID,
  displayName: "Champions League",
  colors: {
    background: "#0c1220",
    surface: "#101a2e",
    ink: "#eef2ff",
    inkMuted: "#7b8bb8",
    accent: "#ffb703",
    accentInk: "#101a2e",
  },
  fonts: {
    display: "'Rajdhani', sans-serif",
    body: "'Rajdhani', sans-serif",
    mono: "'Rajdhani', sans-serif",
  },
  sounds: {},
  buzzInAnimationId: "scoreboardPulse",
  buttonPressAnimationId: "scoreboardPulse",
  correctAnswerAnimationId: "confettiBurst",
};
