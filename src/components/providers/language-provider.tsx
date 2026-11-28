"use client";

import {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from "react";
import {
  DEFAULT_LOCALE,
  LOCALE_STORAGE_KEY,
  type Locale,
  localeCookieValue,
  normalizeLocale,
} from "@/lib/i18n/constants";
import {
  loadLocaleOverrides,
  translate,
  type CatalogOverride,
  type MessageKey,
} from "@/lib/i18n/messages";
import { saveLocalePreference } from "@/lib/profile/locale";

type LanguageContextValue = {
  locale: Locale;
  setLocale: (locale: Locale) => void;
  t: (key: MessageKey, params?: Record<string, string | number>) => string;
};

const LanguageContext = createContext<LanguageContextValue | null>(null);

function persistLocaleLocally(locale: Locale) {
  localStorage.setItem(LOCALE_STORAGE_KEY, locale);
  document.cookie = localeCookieValue(locale);
  document.documentElement.lang = locale;
}

export function LanguageProvider({
  children,
  initialLocale,
  initialOverrides,
}: {
  children: ReactNode;
  initialLocale?: Locale | null;
  initialOverrides?: CatalogOverride;
}) {
  const [state, setState] = useState(() => ({
    locale: normalizeLocale(initialLocale ?? DEFAULT_LOCALE),
    overrides: initialOverrides ?? {},
  }));
  const requestedLocale = useRef(state.locale);

  const setLocale = useCallback((next: Locale) => {
    requestedLocale.current = next;
    persistLocaleLocally(next);
    void saveLocalePreference(next);
    void loadLocaleOverrides(next).then((overrides) => {
      // Ignore a slow response if the user has already picked another language.
      if (requestedLocale.current === next) {
        setState({ locale: next, overrides });
      }
    });
  }, []);

  const { locale, overrides } = state;

  const t = useCallback(
    (key: MessageKey, params?: Record<string, string | number>) => translate(overrides, key, params),
    [overrides],
  );

  const value = useMemo(() => ({ locale, setLocale, t }), [locale, setLocale, t]);

  return <LanguageContext.Provider value={value}>{children}</LanguageContext.Provider>;
}

export function useLanguage() {
  const context = useContext(LanguageContext);
  if (!context) {
    throw new Error("useLanguage must be used within LanguageProvider");
  }
  return context;
}
