import type { Theme } from "../theme.js";
import { astraSignalTheme } from "./astra-signal.js";
import { chronicleTheme } from "./chronicle.js";
import { neonArcadeTheme } from "./neon-arcade.js";
import { championsLeagueTheme } from "./champions-league.js";
import { coldCaseFilesTheme } from "./cold-case-files.js";
import { wizardingAcademyTheme } from "./wizarding-academy.js";
import { familiadaClassicTheme } from "./familiada-classic.js";

export { astraSignalTheme } from "./astra-signal.js";
export { chronicleTheme, CHRONICLE_THEME_ID } from "./chronicle.js";
export { neonArcadeTheme, NEON_ARCADE_THEME_ID } from "./neon-arcade.js";
export { championsLeagueTheme, CHAMPIONS_LEAGUE_THEME_ID } from "./champions-league.js";
export { coldCaseFilesTheme, COLD_CASE_FILES_THEME_ID } from "./cold-case-files.js";
export { wizardingAcademyTheme, WIZARDING_ACADEMY_THEME_ID } from "./wizarding-academy.js";
export { familiadaClassicTheme, FAMILIADA_CLASSIC_THEME_ID } from "./familiada-classic.js";

/**
 * Every theme that ships with the app, for the quiz creator's "start from a
 * preset" picker (docs/00-assumptions.md §3.6). Adding a new built-in theme
 * is additive: write the theme file, then add one line here — nothing else
 * needs to change, since consumers only ever iterate this list rather than
 * importing individual themes by name.
 */
export const BUILT_IN_THEMES: ReadonlyArray<Theme> = [
  astraSignalTheme,
  chronicleTheme,
  neonArcadeTheme,
  championsLeagueTheme,
  coldCaseFilesTheme,
  wizardingAcademyTheme,
  familiadaClassicTheme,
];

export function findBuiltInTheme(themeId: string): Theme | undefined {
  return BUILT_IN_THEMES.find((theme) => theme.id === themeId);
}
