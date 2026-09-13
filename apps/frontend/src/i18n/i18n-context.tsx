import { createContext, useCallback, useContext, useMemo, useState, type ReactNode } from "react";
import {
  DEFAULT_LOCALE,
  SUPPORTED_LOCALES,
  translate,
  type Locale,
  type TranslationKey,
} from "./translations.js";

const LOCALE_STORAGE_KEY = "quiz-game.locale";

export type TFunction = (key: TranslationKey, params?: Record<string, string>) => string;

interface I18nContextValue {
  readonly locale: Locale;
  readonly setLocale: (locale: Locale) => void;
  readonly t: TFunction;
}

const I18nContext = createContext<I18nContextValue | null>(null);

function readStoredLocale(): Locale {
  if (typeof window === "undefined") {
    return DEFAULT_LOCALE;
  }

  const stored = window.localStorage.getItem(LOCALE_STORAGE_KEY);
  return isSupportedLocale(stored) ? stored : DEFAULT_LOCALE;
}

function isSupportedLocale(value: string | null): value is Locale {
  return SUPPORTED_LOCALES.includes(value as Locale);
}

/**
 * The i18n system from docs/00-assumptions.md's localization requirement:
 * a flat translations.ts dictionary keyed by Locale, applied via t() rather
 * than components hard-coding strings. The chosen locale persists across
 * reloads in localStorage, same pattern as no other app state today (there
 * being no session-resume story yet) — this is the first local-persistence
 * need in the frontend.
 */
export function LocaleProvider({ children }: { readonly children: ReactNode }): JSX.Element {
  const [locale, setLocaleState] = useState<Locale>(readStoredLocale);

  const setLocale = useCallback((nextLocale: Locale): void => {
    setLocaleState(nextLocale);
    window.localStorage.setItem(LOCALE_STORAGE_KEY, nextLocale);
  }, []);

  const t = useCallback(
    (key: TranslationKey, params?: Record<string, string>): string =>
      translate(locale, key, params),
    [locale],
  );

  const value = useMemo<I18nContextValue>(() => ({ locale, setLocale, t }), [locale, setLocale, t]);

  return <I18nContext.Provider value={value}>{children}</I18nContext.Provider>;
}

export function useTranslation(): I18nContextValue {
  const context = useContext(I18nContext);

  if (context === null) {
    throw new Error("useTranslation() must be used within a LocaleProvider.");
  }

  return context;
}
