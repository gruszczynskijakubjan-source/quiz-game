import type { Theme } from "@quiz-game/contracts";

/**
 * The palette the whole app wears while familiada is the active mode.
 *
 * The set alone was not enough: the board sat in the middle of a page
 * whose header, buttons and cards were still in whatever theme the
 * moderator had picked, so a teal Astra Signal nav bar framed a Polish
 * game show. The mode takes the page over instead.
 *
 * This is deliberately not a built-in theme. It is never listed in
 * BUILT_IN_THEMES, never offered in a picker and never sent from the
 * backend — nobody chooses it, it simply applies for as long as the mode
 * is running, and the moderator's own theme is untouched underneath and
 * comes back the moment they switch to a different quiz.
 *
 * The stage's CSS reads these same tokens, so the board's amber and the
 * page's buttons cannot drift apart. The only colour the stage keeps to
 * itself is the display's own black, which is darker than the page on
 * purpose.
 */
export const FAMILIADA_STAGE_THEME_ID = "familiada-stage" as const;

export const familiadaStageTheme: Theme = {
  id: FAMILIADA_STAGE_THEME_ID,
  displayName: "Familiada",
  colors: {
    background: "#0b0b14",
    surface: "#15151f",
    ink: "#f6e7c4",
    inkMuted: "#9c8a63",
    accent: "#ffd23f",
    accentInk: "#141006",
  },
  fonts: {
    display: "'Rajdhani', sans-serif",
    body: "'Rajdhani', sans-serif",
    mono: "'Courier Prime', monospace",
  },
  sounds: {},
  /*
   * Steady, not pulsing. The "who is answering" banner stays up for as
   * long as that person is on the spot, and a looping animation on it
   * reads as flashing at the room rather than as emphasis.
   */
  buzzInAnimationId: "steady",
  buttonPressAnimationId: "scoreboardPulse",
  correctAnswerAnimationId: "confettiBurst",
};
