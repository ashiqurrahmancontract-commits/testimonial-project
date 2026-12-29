"use client";

// src/app/_components/not-found.tsx
//
// A shared "not found" panel. Used by the public-space, created-space,
// and dashboard not-found routes so all three feel like one product.
//
// It is a Client Component so the copy can follow the user's language.

import Link from "next/link";
import { useI18n } from "@/lib/i18n/provider";
import { ButtonLink, Card } from "./ui";
import type { TranslationKey } from "@/lib/i18n/dictionary";

export function NotFoundPanel({
  titleKey,
  bodyKey,
  hintKey,
  ctaKey,
  ctaHref = "/",
  minimal = false,
}: {
  titleKey: TranslationKey;
  bodyKey: TranslationKey;
  hintKey?: TranslationKey;
  ctaKey: TranslationKey;
  ctaHref?: string;
  minimal?: boolean;
}) {
  const { t } = useI18n();

  return (
    <Card className="animate-scale-up mx-auto w-full max-w-lg p-8 text-center sm:p-11">
      <span className="mx-auto flex size-16 items-center justify-center rounded-full bg-[var(--surface-muted)] text-[var(--text-subtle)]">
        <svg
          className="size-8"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.6"
          strokeLinecap="round"
          strokeLinejoin="round"
          aria-hidden="true"
        >
          <path d="M9.5 9a2.5 2.5 0 0 1 5 0c0 1.5-1.5 2-2 2.5s-1 1-1 2v.5" />
          <circle cx="11.5" cy="17.5" r="1" fill="currentColor" stroke="none" />
          <circle
            cx="12"
            cy="12"
            r="9"
            stroke="currentColor"
            opacity="0.35"
          />
        </svg>
      </span>

      <h1 className="mt-6 text-balance text-2xl font-bold tracking-tight text-[var(--foreground)]">
        {t(titleKey)}
      </h1>

      <p className="mx-auto mt-3 max-w-sm text-pretty text-[14.5px] leading-relaxed text-[var(--text-muted)]">
        {t(bodyKey)}
      </p>

      {hintKey ? (
        <p className="mx-auto mt-3 max-w-sm text-[13px] leading-relaxed text-[var(--text-subtle)]">
          {t(hintKey)}
        </p>
      ) : null}

      <div className="mt-8 flex flex-col items-stretch gap-2.5 sm:flex-row sm:justify-center">
        <Link
          href="/"
          className="inline-flex h-11 items-center justify-center gap-2 rounded-full border border-[var(--border-strong)] bg-[var(--surface)] px-5 text-[14px] font-semibold text-[var(--foreground)] transition hover:border-[var(--crimson)] hover:text-[var(--crimson)]"
        >
          {t("common.backToHome")}
        </Link>
        <ButtonLink href={ctaHref} size="lg">
          {t(ctaKey)}
        </ButtonLink>
      </div>

      {minimal ? null : null}
    </Card>
  );
}
