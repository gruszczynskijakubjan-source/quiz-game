import type { Theme } from "../theme.js";
import { astraSignalTheme } from "./astra-signal.js";
import { chronicleTheme } from "./chronicle.js";
import { neonArcadeTheme } from "./neon-arcade.js";
import { championsLeagueTheme } from "./champions-league.js";
import { coldCaseFilesTheme } from "./cold-case-files.js";

export { astraSignalTheme } from "./astra-signal.js";
export { chronicleTheme } from "./chronicle.js";
export { neonArcadeTheme } from "./neon-arcade.js";
export { championsLeagueTheme } from "./champions-league.js";
export { coldCaseFilesTheme } from "./cold-case-files.js";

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
];

export function findBuiltInTheme(themeId: string): Theme | undefined {
  return BUILT_IN_THEMES.find((theme) => theme.id === themeId);
}
