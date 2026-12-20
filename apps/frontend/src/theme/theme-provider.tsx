import {
  createContext,
  useContext,
  useEffect,
  useMemo,
  type CSSProperties,
  type ReactNode,
} from "react";
import {
  CHAMPIONS_LEAGUE_THEME_ID,
  CHRISTMAS_EVE_THEME_ID,
  CHRONICLE_THEME_ID,
  COLD_CASE_FILES_THEME_ID,
  NEON_ARCADE_THEME_ID,
  TOON_CITY_THEME_ID,
  WIZARDING_ACADEMY_THEME_ID,
  type Theme,
} from "@quiz-game/contracts";
import { MagicalEffectsOverlay } from "./MagicalEffectsOverlay.js";
import { WizardingHallBackground } from "./WizardingHallBackground.js";
import { NeonArcadeBackground } from "./NeonArcadeBackground.js";
import { ColdCaseBackground } from "./ColdCaseBackground.js";
import { ChronicleBackground } from "./ChronicleBackground.js";
import { ChampionsLeagueBackground } from "./ChampionsLeagueBackground.js";
import { ToonCityBackground } from "./ToonCityBackground.js";
import { ChristmasEveBackground } from "./ChristmasEveBackground.js";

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
  // Lets a theme restyle shared pieces (cards, buttons) beyond what its
  // tokens can say, scoped to that theme alone — see theme-tokens.css.
  document.documentElement.dataset["themeId"] = theme.id;
}

/**
 * The animated backdrop that belongs to a theme, for the themes that have
 * one. Shared by the page-wide provider and by anything that previews a
 * theme in a box (ThemeScope), so the two can never disagree about which
 * scene goes with which theme.
 */
export function ThemeScene({ themeId }: { readonly themeId: string }): JSX.Element | null {
  switch (themeId) {
    case WIZARDING_ACADEMY_THEME_ID:
      return (
        <>
          <WizardingHallBackground />
          <MagicalEffectsOverlay />
        </>
      );
    case NEON_ARCADE_THEME_ID:
      return <NeonArcadeBackground />;
    case COLD_CASE_FILES_THEME_ID:
      return <ColdCaseBackground />;
    case CHRONICLE_THEME_ID:
      return <ChronicleBackground />;
    case CHAMPIONS_LEAGUE_THEME_ID:
      return <ChampionsLeagueBackground />;
    case TOON_CITY_THEME_ID:
      return <ToonCityBackground />;
    case CHRISTMAS_EVE_THEME_ID:
      return <ChristmasEveBackground />;
    default:
      return null;
  }
}

/** A theme's tokens as inline CSS custom properties, for setting on one element instead of :root. */
export function themeTokenStyle(theme: Theme): CSSProperties {
  return {
    ["--theme-background" as string]: theme.colors.background,
    ["--theme-surface" as string]: theme.colors.surface,
    ["--theme-ink" as string]: theme.colors.ink,
    ["--theme-ink-muted" as string]: theme.colors.inkMuted,
    ["--theme-accent" as string]: theme.colors.accent,
    ["--theme-accent-ink" as string]: theme.colors.accentInk,
    ["--theme-font-display" as string]: theme.fonts.display,
    ["--theme-font-body" as string]: theme.fonts.body,
    ["--theme-font-mono" as string]: theme.fonts.mono,
  };
}

/**
 * The page's theme. There is exactly one of these, at the top of the app:
 * it is the only thing allowed to write to :root.
 *
 * Anything that needs a different theme in part of the page — the
 * creator's preview, the quiz picker's cards — uses ThemeScope instead.
 * The creator used to mount a second ThemeProvider, which overwrote :root
 * with whatever it was editing and never put it back, so leaving the
 * creator mid-game left the whole app on the creator's theme.
 */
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
      <ThemeScene themeId={theme.id} />
      {children}
    </ThemeContext.Provider>
  );
}

/**
 * A theme applied to one box rather than the page: its tokens are set on
 * this element, so they cascade to its children and nowhere else, and
 * nothing outside it changes or needs restoring afterwards.
 *
 * `scene` adds the theme's animated backdrop inside the box. The scenes
 * are written for the full screen and position themselves `fixed`; a
 * transform on their wrapper makes that box their containing block
 * instead of the viewport, so the same component previews in a card.
 */
export function ThemeScope({
  theme,
  scene,
  style,
  children,
}: {
  readonly theme: Theme;
  /** Rendered behind the content, clipped to the box. */
  readonly scene?: ReactNode;
  readonly style?: CSSProperties;
  readonly children: ReactNode;
}): JSX.Element {
  const contextValue = useMemo(() => theme, [theme]);

  return (
    <ThemeContext.Provider value={contextValue}>
      <div
        style={{
          ...themeTokenStyle(theme),
          position: "relative",
          isolation: "isolate",
          color: "var(--theme-ink)",
          fontFamily: "var(--theme-font-body)",
          ...style,
        }}
      >
        {scene !== undefined && (
          <div
            aria-hidden="true"
            style={{
              position: "absolute",
              inset: 0,
              overflow: "hidden",
              transform: "translateZ(0)",
              borderRadius: "inherit",
              pointerEvents: "none",
            }}
          >
            {scene}
          </div>
        )}
        <div style={{ position: "relative" }}>{children}</div>
      </div>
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
