"use client";

// src/app/_components/footer.tsx
//
// The site footer.
//
// Split out of chrome.tsx so the copyright year can be computed on the
// server. A Client Component that reads `new Date()` during prerender
// trips Next.js's "unstable value" guard — the year changes only once a
// year, so the server resolves it and hands it down as a plain prop.

import Link from "next/link";
import { useI18n } from "@/lib/i18n/provider";
import { ArrowRightIcon, LogoMark } from "./ui";

export function SiteFooter({ year }: { year: number }) {
  const { t } = useI18n();

  const columns: { heading: string; links: { href: string; label: string }[] }[] = [
    {
      heading: t("footer.product"),
      links: [
        { href: "/#how-it-works", label: t("nav.howItWorks") },
        { href: "/#features", label: t("nav.features") },
        { href: "/billing", label: t("nav.pricing") },
      ],
    },
    {
      heading: t("footer.company"),
      links: [
        { href: "/#example", label: t("example.title") },
        { href: "/#trust", label: t("trust.title") },
        { href: "/", label: t("nav.allSpaces") },
      ],
    },
    {
      heading: t("footer.resources"),
      links: [
        { href: "/#how-it-works", label: t("footer.help") },
        { href: "/billing", label: t("billing.faqTitle") },
        { href: "/", label: t("nav.home") },
      ],
    },
  ];

  return (
    <footer
      data-site-footer
      className="mt-auto border-t border-[var(--border)] bg-[var(--surface-muted)]"
    >
      <div className="mx-auto max-w-6xl px-4 py-12 sm:px-6 sm:py-14 lg:px-8">
        <div className="grid gap-10 md:grid-cols-[1.4fr_2fr]">
          {/* Brand column */}
          <div>
            <Link
              href="/"
              className="inline-flex items-center gap-2.5"
              aria-label={t("brand.name")}
            >
              <LogoMark className="size-8 text-[var(--crimson)]" />
              <span className="text-base font-bold tracking-tight text-[var(--foreground)]">
                {t("brand.name")}
              </span>
            </Link>
            <p className="mt-4 max-w-xs text-[13.5px] leading-relaxed text-[var(--text-muted)]">
              {t("footer.tagline")}
            </p>
          </div>

          {/* Link columns */}
          <div className="grid grid-cols-2 gap-8 sm:grid-cols-3">
            {columns.map((column) => (
              <div key={column.heading}>
                <h2 className="text-[12px] font-bold uppercase tracking-[0.09em] text-[var(--text-subtle)]">
                  {column.heading}
                </h2>
                <ul className="mt-4 space-y-2.5">
                  {column.links.map((link) => (
                    <li key={`${column.heading}-${link.href}-${link.label}`}>
                      <Link
                        href={link.href}
                        className="inline-block text-[13.5px] text-[var(--text-muted)] transition-colors duration-200 hover:text-[var(--crimson)]"
                      >
                        {link.label}
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </div>

        {/* Bottom bar */}
        <div className="mt-10 flex flex-col gap-3 border-t border-[var(--border)] pt-6 sm:flex-row sm:items-center sm:justify-between">
          <p className="text-[12.5px] text-[var(--text-subtle)]">
            © {year} {t("brand.name")}. {t("footer.rights")}
          </p>
          <div className="flex flex-wrap items-center gap-x-5 gap-y-2">
            <span className="text-[12.5px] text-[var(--text-subtle)]">
              {t("footer.builtWith")}
            </span>
            <Link
              href="/"
              className="inline-flex items-center gap-1 text-[12.5px] font-semibold text-[var(--crimson)] transition hover:gap-1.5"
            >
              {t("nav.home")}
              <ArrowRightIcon className="size-3.5" />
            </Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
