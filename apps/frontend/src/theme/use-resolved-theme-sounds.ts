import { useEffect, useState } from "react";
import type { Theme, ThemeSoundTokens } from "@quiz-game/contracts";
import { loadThemeSoundPack } from "./theme-sound-packs.js";

/**
 * Resolves the audio a theme should actually play: its own `sounds` (a
 * custom quiz's uploaded theme already carries real data: URIs there) if
 * present, otherwise whatever lazy-loaded pack theme-sound-packs.ts has
 * registered for its id. Starts silent (theme.sounds, usually `{}` for a
 * built-in theme) and swaps in the loaded pack once the dynamic import
 * resolves — a brief gap rather than blocking on a multi-megabyte fetch
 * before the page can render at all.
 */
export function useResolvedThemeSounds(theme: Theme): ThemeSoundTokens {
  const [pack, setPack] = useState<ThemeSoundTokens | null>(null);

  useEffect(() => {
    let cancelled = false;
    setPack(null);

    void loadThemeSoundPack(theme.id).then((loadedPack) => {
      if (!cancelled) {
        setPack(loadedPack);
      }
    });

    return () => {
      cancelled = true;
    };
  }, [theme.id]);

  return pack ?? theme.sounds;
}
