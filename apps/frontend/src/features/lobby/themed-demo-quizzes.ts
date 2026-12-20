import { BUILT_IN_THEMES, type Quiz, type Theme } from "@quiz-game/contracts";
import { createDemoClassicQuiz } from "./demo-classic-quiz.js";
import { createDemoPictureQuiz } from "./demo-picture-quiz.js";

export interface ThemedDemoQuiz {
  readonly theme: Theme;
  readonly quiz: Quiz;
}

/**
 * One ready-to-play demo quiz per built-in theme (packages/contracts/src/themes) —
 * lets the moderator try every theme's full look/sound without hand-writing
 * a quiz file, from either CreateOrJoinPanel's "start with" buttons or
 * LoadQuizControl's mid-session quiz swap. Game modes are spread across
 * the themes purely for variety; nothing about a theme dictates a mode,
 * so any combination the Test Mode screen offers already covers the rest.
 *
 * Familiada is deliberately absent. It renders its own set instead of the
 * active theme (FamiliadaStage), so pairing it with a theme here would
 * offer "try this theme" and then show none of it — which is exactly what
 * happened to Chronicle and Wizarding Academy when the mode stopped being
 * a theme.
 */
export function createThemedDemoQuizzes(): ReadonlyArray<ThemedDemoQuiz> {
  const themesById = new Map(BUILT_IN_THEMES.map((theme) => [theme.id, theme]));

  function themeFor(themeId: string): Theme {
    const theme = themesById.get(themeId);

    if (theme === undefined) {
      throw new Error(`Unknown built-in theme id "${themeId}".`);
    }

    return theme;
  }

  return [
    { theme: themeFor("astra-signal"), quiz: createDemoClassicQuiz() },
    { theme: themeFor("chronicle"), quiz: createDemoPictureQuiz("mosaic") },
    { theme: themeFor("neon-arcade"), quiz: createDemoPictureQuiz("mosaic") },
    { theme: themeFor("champions-league"), quiz: createDemoClassicQuiz() },
    { theme: themeFor("cold-case-files"), quiz: createDemoPictureQuiz("blur") },
    { theme: themeFor("wizarding-academy"), quiz: createDemoClassicQuiz() },
    { theme: themeFor("toon-city"), quiz: createDemoClassicQuiz() },
    { theme: themeFor("christmas-eve"), quiz: createDemoClassicQuiz() },
  ];
}
