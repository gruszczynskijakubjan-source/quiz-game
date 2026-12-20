import type { ThemeSoundTokens } from "@quiz-game/contracts";

/**
 * Maps a built-in theme id to a dynamic import of its sound pack
 * (./sound-packs/*.ts) — every built-in Theme object itself ships with
 * `sounds: {}` (packages/contracts/src/themes), so none of this audio is
 * part of the frontend's main bundle. Vite code-splits each dynamic
 * import() into its own chunk automatically, fetched only once a theme
 * actually becomes active (useResolvedThemeSounds.ts), instead of every
 * theme's multi-megabyte audio loading on every page visit regardless of
 * which theme (if any) ends up in use.
 */
const soundPackLoaders: Record<string, () => Promise<{ default: ThemeSoundTokens }>> = {
  "astra-signal": () => import("./sound-packs/astra-signal.js"),
  chronicle: () => import("./sound-packs/chronicle.js"),
  "neon-arcade": () => import("./sound-packs/neon-arcade.js"),
  "champions-league": () => import("./sound-packs/champions-league.js"),
  "cold-case-files": () => import("./sound-packs/cold-case-files.js"),
  "wizarding-academy": () => import("./sound-packs/wizarding-academy.js"),
  "toon-city": () => import("./sound-packs/toon-city.js"),
  "christmas-eve": () => import("./sound-packs/christmas-eve.js"),
  // Keyed by the Familiada set's own palette id, since the mode swaps the
  // page onto it while it runs (familiada-stage-theme.ts).
  "familiada-stage": () => import("./sound-packs/familiada.js"),
};

/** Null for a theme id with no registered pack — a custom quiz's own uploaded theme, for instance. */
export async function loadThemeSoundPack(themeId: string): Promise<ThemeSoundTokens | null> {
  const loader = soundPackLoaders[themeId];

  if (loader === undefined) {
    return null;
  }

  const soundModule = await loader();
  return soundModule.default;
}
