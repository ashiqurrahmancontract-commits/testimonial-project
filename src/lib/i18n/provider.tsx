"use client";

// src/lib/i18n/provider.tsx
//
// Client-side bilingual runtime for Testimonial Spaces.
//
// Why client-side rather than a locale-prefixed route tree:
//   * The app has no authentication and every route is reachable without a
//     prefix. Adding /[locale]/... would change every public URL — and the
//     public URL is the product. The slug is what people share.
//   * The language is a *preference of the reader*, not of the space. A
//     coach and their customers may use different languages on the same
//     link.
//   * Persistence via localStorage survives navigation and refresh, and the
//     server-rendered pages still work (they render in English until the
//     provider hydrates).
//
// The provider sits in the root layout so every page — server or client —
// can read the current locale through `useI18n()`.

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useSyncExternalStore,
} from "react";
import {
  dictionaries,
  interpolate,
  LOCALE_SHORT,
  type Locale,
  type TranslationKey,
} from "./dictionary";

const STORAGE_KEY = "ts.locale";

/** Order used when cycling the switcher. */
export const LOCALE_ORDER: Locale[] = ["en", "bn"];

type I18nContextValue = {
  locale: Locale;
  setLocale: (locale: Locale) => void;
  toggleLocale: () => void;
  t: (key: TranslationKey, values?: Record<string, string | number>) => string;
  /** BCP-47 tag for <html lang> and Intl formatting. */
  htmlLang: string;
  /** Intl locale used for dates and numbers. */
  intlLocale: string;
  /** True once the provider has read the persisted preference on the client. */
  ready: boolean;
};

const I18nContext = createContext<I18nContextValue | null>(null);

const INT_LOCALES: Record<Locale, string> = {
  en: "en-US",
  bn: "bn-BD",
};

function isLocale(value: unknown): value is Locale {
  return value === "en" || value === "bn";
}

/**
 * Reads the persisted locale. Runs only on the client — the server has no
 * access to localStorage, and rendering English on the server avoids a
 * hydration mismatch.
 */
function readStoredLocale(): Locale | null {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    return isLocale(raw) ? raw : null;
  } catch {
    // localStorage can throw in private-browsing modes or when cookies are
    // blocked. Fall back to the browser preference, then English.
    return null;
  }
}

function readBrowserPreference(): Locale {
  try {
    const nav = window.navigator?.language?.toLowerCase() ?? "";
    if (nav.startsWith("bn")) return "bn";
  } catch {
    /* ignore */
  }
  return "en";
}

// ---------------------------------------------------------------------------
// External locale store
//
// The active locale lives outside React so that reading it never requires a
// state update inside an effect. `useSyncExternalStore` subscribes us to the
// store and gives us a server snapshot of "en" for the initial HTML, then
// switches to the persisted value on the client without a hydration mismatch.
// ---------------------------------------------------------------------------

type LocaleListener = () => void;

const listeners = new Set<LocaleListener>();

let currentLocale: Locale = "en";
/** Snapshot of the locale used during SSR / before hydration. */
const serverSnapshot: Locale = "en";
/** True once the client has read the persisted preference. */
let hydrated = false;

function emit() {
  for (const listener of listeners) listener();
}

function subscribe(listener: LocaleListener) {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

/**
 * Reads the current locale from the store. On the server (and during the
 * very first client render, before the store is hydrated) this returns the
 * English snapshot so the markup matches what the server sent.
 */
function getLocaleSnapshot(): Locale {
  return currentLocale;
}

/** Reads the locale without subscribing — used only for the initial seed. */
function getServerSnapshot(): Locale {
  return serverSnapshot;
}

/**
 * Whether the store has been seeded from localStorage. `false` on the server
 * and during the first client render, `true` afterwards.
 */
function getHydratedSnapshot(): boolean {
  return hydrated;
}

function getServerHydratedSnapshot(): boolean {
  return false;
}

function applyLocale(next: Locale) {
  if (next === currentLocale) return;
  currentLocale = next;
  try {
    window.localStorage.setItem(STORAGE_KEY, next);
  } catch {
    // Non-fatal: the language still applies for this page view.
  }
  emit();
}

/**
 * Seeds the store from localStorage / the browser preference. Called once
 * when the provider mounts. Mutating the external store from an effect is
 * safe — it is exactly the "subscribe to an external system" pattern.
 */
function hydrateLocale() {
  const stored = readStoredLocale();
  if (stored) {
    applyLocale(stored);
    return;
  }
  // First visit: honour the browser's language preference when it is
  // Bengali, otherwise stay in English.
  const preferred = readBrowserPreference();
  if (preferred === "bn") applyLocale("bn");
}

export function I18nProvider({ children }: { children: React.ReactNode }) {
  const locale = useSyncExternalStore(
    subscribe,
    getLocaleSnapshot,
    getServerSnapshot,
  );
  const ready = useSyncExternalStore(
    subscribe,
    getHydratedSnapshot,
    getServerHydratedSnapshot,
  );

  // Seed the store from localStorage on mount. The store update triggers a
  // re-render through `subscribe`, so no setState-in-effect is needed for
  // the locale itself.
  useEffect(() => {
    hydrateLocale();
    hydrated = true;
    emit();
  }, []);

  // Keep <html lang> and <html dir> in sync for screen readers and for
  // the Bengali font stack.
  useEffect(() => {
    const root = document.documentElement;
    root.lang = locale;
    root.dataset.locale = locale;
  }, [locale]);

  const setLocale = useCallback((next: Locale) => {
    applyLocale(next);
  }, []);

  const toggleLocale = useCallback(() => {
    applyLocale(currentLocale === "en" ? "bn" : "en");
  }, []);

  const t = useCallback(
    (key: TranslationKey, values?: Record<string, string | number>) => {
      const dict = dictionaries[locale] as Record<string, string>;
      const template = dict[key] ?? (dictionaries.en as Record<string, string>)[key] ?? key;
      return interpolate(template, values);
    },
    [locale],
  );

  const value = useMemo<I18nContextValue>(
    () => ({
      locale,
      setLocale,
      toggleLocale,
      t,
      htmlLang: locale,
      intlLocale: INT_LOCALES[locale],
      ready,
    }),
    [locale, setLocale, toggleLocale, t, ready],
  );

  return <I18nContext.Provider value={value}>{children}</I18nContext.Provider>;
}

/**
 * Access the i18n runtime. Must be called inside <I18nProvider>.
 *
 * Components that render on the server will initially see "en"; the
 * provider corrects them on hydration. To avoid a visible flash of the
 * wrong language we keep the server markup identical between locales for
 * structural chrome, and rely on the provider flipping text content
 * immediately after mount.
 */
export function useI18n(): I18nContextValue {
  const ctx = useContext(I18nContext);
  if (!ctx) {
    throw new Error("useI18n must be used within <I18nProvider>");
  }
  return ctx;
}

/** Shorthand for the compact switcher label. */
export function useLocaleShort(): Record<Locale, string> {
  return LOCALE_SHORT;
}
