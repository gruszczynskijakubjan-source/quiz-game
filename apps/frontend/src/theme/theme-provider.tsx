import { createContext, useContext, useEffect, useMemo, type ReactNode } from "react";
import {
  CHAMPIONS_LEAGUE_THEME_ID,
  CHRONICLE_THEME_ID,
  COLD_CASE_FILES_THEME_ID,
  NEON_ARCADE_THEME_ID,
  WIZARDING_ACADEMY_THEME_ID,
  type Theme,
} from "@quiz-game/contracts";
import { MagicalEffectsOverlay } from "./MagicalEffectsOverlay.js";
import { WizardingHallBackground } from "./WizardingHallBackground.js";
import { NeonArcadeBackground } from "./NeonArcadeBackground.js";
import { ColdCaseBackground } from "./ColdCaseBackground.js";
import { ChronicleBackground } from "./ChronicleBackground.js";
import { ChampionsLeagueBackground } from "./ChampionsLeagueBackground.js";

/**
 * The runtime half of the Theme Rendering Engine
 * (docs/18-frontend-component-architecture.md §1): reads a Theme and writes
 * its tokens as CSS custom properties on the document root. Every themed
 * component consumes those properties (var(--theme-accent), etc.) rather
 * than importing Theme directly — this is what keeps a new theme a pure
 * data change, with zero component code to touch.
 */

const ThemeContext = createContext<Theme | null>(null);

function applyThemeTokens(theme: Theme): void {
  const root = document.documentElement.style;

  root.setProperty("--theme-background", theme.colors.background);
  root.setProperty("--theme-surface", theme.colors.surface);
  root.setProperty("--theme-ink", theme.colors.ink);
  root.setProperty("--theme-ink-muted", theme.colors.inkMuted);
  root.setProperty("--theme-accent", theme.colors.accent);
  root.setProperty("--theme-accent-ink", theme.colors.accentInk);
  root.setProperty("--theme-font-display", theme.fonts.display);
  root.setProperty("--theme-font-body", theme.fonts.body);
  root.setProperty("--theme-font-mono", theme.fonts.mono);
}

export function ThemeProvider({
  theme,
  children,
}: {
  readonly theme: Theme;
  readonly children: ReactNode;
}): JSX.Element {
  useEffect(() => {
    applyThemeTokens(theme);
  }, [theme]);

  const contextValue = useMemo(() => theme, [theme]);

  return (
    <ThemeContext.Provider value={contextValue}>
      {theme.id === WIZARDING_ACADEMY_THEME_ID && <WizardingHallBackground />}
      {theme.id === WIZARDING_ACADEMY_THEME_ID && <MagicalEffectsOverlay />}
      {theme.id === NEON_ARCADE_THEME_ID && <NeonArcadeBackground />}
      {theme.id === COLD_CASE_FILES_THEME_ID && <ColdCaseBackground />}
      {theme.id === CHRONICLE_THEME_ID && <ChronicleBackground />}
      {theme.id === CHAMPIONS_LEAGUE_THEME_ID && <ChampionsLeagueBackground />}
      {children}
    </ThemeContext.Provider>
  );
}

export function useActiveTheme(): Theme {
  const theme = useContext(ThemeContext);

  if (theme === null) {
    throw new Error("useActiveTheme must be used within a ThemeProvider.");
  }

  return theme;
}
