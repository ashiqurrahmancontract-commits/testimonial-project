"use client";

// src/app/_components/translated-text.tsx
//
// Lets a Server Component render text that follows the user's language
// preference.
//
// The i18n runtime lives on the client, so server-rendered markup cannot
// know the locale at request time. Rather than duplicating every string
// into a client component, server components wrap the dynamic bits in
// <Translated> (or <TranslatedText>) and pass the English source plus the
// translation key.
//
// The component renders the English text on the server (so the first paint
// is complete and SEO-friendly) and swaps to the active locale immediately
// after hydration.

import { useSyncExternalStore } from "react";
import { useI18n } from "@/lib/i18n/provider";
import type { TranslationKey } from "@/lib/i18n/dictionary";

/**
 * Tracks whether the component has hydrated on the client.
 *
 * Server-rendered markup must show the English fallback so the first paint
 * is complete and SEO-friendly; the translated string replaces it as soon as
 * the tree is interactive. `useSyncExternalStore` gives us that signal
 * without a setState inside an effect.
 */
const emptySubscribe = () => () => {};

function useHasHydrated() {
  return useSyncExternalStore(
    emptySubscribe,
    () => true,
    () => false,
  );
}

type Props = {
  /** Translation key. */
  k: TranslationKey;
  /** Interpolation values, e.g. { name: "Alex" }. */
  v?: Record<string, string | number>;
  /** English fallback shown before hydration and if the key is missing. */
  fallback?: string;
  /** Render as this element. Defaults to a <span>. */
  as?: "span" | "p" | "h1" | "h2" | "h3" | "h4" | "div" | "li" | "strong";
  className?: string;
};

/**
 * Inline translatable text.
 *
 * @example
 *   <Translated k="nav.home" />
 *   <Translated k="dash.stat.totalHintMany" v={{ count: 12 }} />
 */
export function Translated({
  k,
  v,
  fallback,
  as: Tag = "span",
  className,
}: Props) {
  const { t } = useI18n();
  const hydrated = useHasHydrated();

  const content = hydrated ? t(k, v) : (fallback ?? t(k, v));

  return <Tag className={className}>{content}</Tag>;
}

/**
 * A block of translatable text with a fallback. Useful when the English
 * string is long or contains markup.
 */
export function TranslatedText({
  k,
  v,
  fallback,
  as: Tag = "p",
  className,
}: {
  k: TranslationKey;
  v?: Record<string, string | number>;
  fallback: string;
  as?: "p" | "span" | "div" | "h2" | "h3";
  className?: string;
}) {
  const { t, locale } = useI18n();
  const hydrated = useHasHydrated();

  const content = hydrated ? t(k, v) : fallback;

  return (
    <Tag className={className} lang={hydrated ? locale : undefined}>
      {content}
    </Tag>
  );
}
