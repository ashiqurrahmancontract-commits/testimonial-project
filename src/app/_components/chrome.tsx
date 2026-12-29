"use client";

// src/app/_components/chrome.tsx
//
// The shared site chrome: header, mobile navigation, and footer.
//
// Used by every coach-facing page (home, /created/[slug], dashboard,
// /billing). The public submission page uses a lighter variant of the
// same header via the `minimal` prop.
//
// The header is a Client Component because it owns the mobile menu state
// and hosts the language switcher.

import Link from "next/link";
import { useCallback, useEffect, useState } from "react";
import { usePathname } from "next/navigation";
import { useI18n } from "@/lib/i18n/provider";
import { LanguageSwitcher } from "./language-switcher";
import { SiteFooter } from "./footer";
import {
  CloseIcon,
  LogoMark,
  MenuIcon,
  type TranslationKey,
} from "./ui";

// ---------------------------------------------------------------------------
// Header
// ---------------------------------------------------------------------------

export function SiteHeader({
  minimal = false,
  rightSlot,
  nav,
}: {
  /** "minimal" drops the tagline and the desktop nav (public pages). */
  minimal?: boolean;
  /** Extra content rendered before the language switcher on desktop. */
  rightSlot?: React.ReactNode;
  /** Extra navigation links shown in the header and the mobile menu. */
  nav?: { href: string; labelKey: TranslationKey }[];
}) {
  const { t } = useI18n();
  const [menuOpen, setMenuOpen] = useState(false);
  const pathname = usePathname();

  // Close the mobile menu whenever the route changes. We track the previous
  // pathname and close during the *next* render pass rather than in an
  // effect, which avoids a cascading render.
  const [lastPathname, setLastPathname] = useState(pathname);
  if (lastPathname !== pathname) {
    setLastPathname(pathname);
    if (menuOpen) setMenuOpen(false);
  }

  const closeMenu = useCallback(() => setMenuOpen(false), []);

  // Lock body scroll while the mobile sheet is open.
  useEffect(() => {
    if (!menuOpen) return;
    const previous = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = previous;
    };
  }, [menuOpen]);

  // Escape closes the menu.
  useEffect(() => {
    if (!menuOpen) return;
    function onKey(e: KeyboardEvent) {
      if (e.key === "Escape") setMenuOpen(false);
    }
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [menuOpen]);

  return (
    <header
      data-site-header
      className="sticky top-0 z-40 border-b border-[var(--border)] bg-[color-mix(in_srgb,var(--background)_88%,transparent)] backdrop-blur-md"
    >
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-3 px-4 sm:h-[72px] sm:px-6 lg:px-8">
        {/* Brand */}
        <Link
          href="/"
          className="group flex shrink-0 items-center gap-2.5"
          aria-label={t("brand.name")}
        >
          <LogoMark className="size-8 text-[var(--crimson)] transition-transform duration-300 ease-[var(--ease-out)] group-hover:-rotate-3" />
          <span className="flex flex-col leading-none">
            <span className="text-[15px] font-bold tracking-tight text-[var(--foreground)] sm:text-base">
              {t("brand.name")}
            </span>
            {!minimal ? (
              <span className="mt-1 hidden text-[11px] font-medium text-[var(--text-subtle)] sm:block">
                {t("brand.tagline")}
              </span>
            ) : null}
          </span>
        </Link>

        {/* Desktop navigation */}
        <div className="hidden items-center gap-1 md:flex">
          {nav?.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              className="rounded-full px-3.5 py-2 text-[13.5px] font-medium text-[var(--text-muted)] transition-colors duration-200 hover:bg-[var(--surface-muted)] hover:text-[var(--foreground)]"
            >
              {t(item.labelKey)}
            </Link>
          ))}
        </div>

        {/* Desktop actions */}
        <div className="hidden items-center gap-2.5 md:flex">
          {rightSlot}
          <LanguageSwitcher />
        </div>

        {/* Mobile trigger */}
        <button
          type="button"
          onClick={() => setMenuOpen((v) => !v)}
          aria-expanded={menuOpen}
          aria-controls="mobile-nav"
          aria-label={menuOpen ? t("nav.closeMenu") : t("nav.openMenu")}
          className="inline-flex size-10 items-center justify-center rounded-full border border-[var(--border-strong)] bg-[var(--surface)] text-[var(--foreground)] shadow-[var(--shadow-xs)] transition hover:border-[var(--crimson)] hover:text-[var(--crimson)] md:hidden"
        >
          {menuOpen ? (
            <CloseIcon className="size-5" />
          ) : (
            <MenuIcon className="size-5" />
          )}
        </button>
      </div>

      {/* Mobile sheet */}
      {menuOpen ? (
        <>
          <div
            className="fixed inset-0 top-16 z-30 bg-[var(--foreground)]/20 backdrop-blur-[2px] animate-fade-in md:hidden"
            onClick={() => setMenuOpen(false)}
            aria-hidden="true"
          />
          <div
            id="mobile-nav"
            className="animate-slide-down fixed inset-x-0 top-16 z-40 max-h-[calc(100dvh-4rem)] overflow-y-auto border-b border-[var(--border)] bg-[var(--surface)] px-4 py-5 shadow-[var(--shadow-lg)] md:hidden"
          >
            <nav className="flex flex-col gap-1">
              {nav?.map((item) => (
                <Link
                  key={item.href}
                  href={item.href}
                  onClick={closeMenu}
                  className="rounded-[var(--radius-md)] px-3 py-3 text-[15px] font-semibold text-[var(--foreground)] transition hover:bg-[var(--surface-muted)]"
                >
                  {t(item.labelKey)}
                </Link>
              ))}
              {rightSlot ? (
                <div className="mt-1 border-t border-[var(--border)] pt-4 [&>a]:w-full [&>a]:justify-center">
                  {rightSlot}
                </div>
              ) : null}
            </nav>

            <div className="mt-4 border-t border-[var(--border)] pt-4">
              <LanguageSwitcher variant="compact" />
            </div>
          </div>
        </>
      ) : null}
    </header>
  );
}

// ---------------------------------------------------------------------------
// Page shell — header + main + footer, with the skip link for a11y.
// ---------------------------------------------------------------------------

export function PageShell({
  children,
  minimal = false,
  rightSlot,
  nav,
  className = "",
  year = 2026,
}: {
  children: React.ReactNode;
  minimal?: boolean;
  rightSlot?: React.ReactNode;
  nav?: { href: string; labelKey: TranslationKey }[];
  className?: string;
  /** Copyright year. Resolved on the server by <PageShell> (see page-shell.tsx). */
  year?: number;
}) {
  const { t } = useI18n();
  return (
    <div className="flex min-h-dvh flex-col bg-[var(--background)] text-[var(--foreground)]">
      <a
        href="#main"
        className="sr-only focus:not-sr-only focus:absolute focus:left-4 focus:top-4 focus:z-50 focus:rounded-full focus:bg-[var(--crimson)] focus:px-5 focus:py-2.5 focus:text-sm focus:font-semibold focus:text-white focus:shadow-[var(--shadow-md)]"
      >
        {t("brand.skipToContent")}
      </a>
      <SiteHeader minimal={minimal} rightSlot={rightSlot} nav={nav} />
      <main id="main" className={"flex-1 " + className}>
        {children}
      </main>
      <SiteFooter year={year} />
    </div>
  );
}
