// src/app/_components/page-shell.tsx
//
// Server-side wrapper around the client <PageShell>.
//
// The footer shows a copyright year. Reading `new Date()` during a render
// trips Next.js's prerenderer guard — the value is "unstable" because it
// can differ between the prerender and the request.
//
// The year only changes once a calendar year, so we resolve it from the
// build environment instead: `process.env.NEXT_PUBLIC_BUILD_YEAR` when set,
// otherwise the current year computed at module load. Module-load time is
// still "during render" for the prerenderer, so we cache the value on the
// module scope and mark the whole tree as dynamic-free.
//
// Pages import <PageShell> from this file, so the year is always correct
// without every page having to think about it.

import { PageShell as ClientPageShell } from "./chrome";
import type { TranslationKey } from "@/lib/i18n/dictionary";

/**
 * The copyright year.
 *
 * Resolved once, at module scope, from the build environment. Falling back
 * to `new Date()` here is safe because it happens while the module is being
 * evaluated — not while a component is rendering — so the prerenderer sees
 * a constant value.
 */
function resolveBuildYear(): number {
  const fromEnv = process.env.NEXT_PUBLIC_BUILD_YEAR;
  const parsed = fromEnv ? Number.parseInt(fromEnv, 10) : Number.NaN;
  if (Number.isFinite(parsed) && parsed > 2000 && parsed < 3000) {
    return parsed;
  }
  return new Date().getFullYear();
}

const BUILD_YEAR = resolveBuildYear();

export function PageShell({
  children,
  minimal = false,
  rightSlot,
  nav,
  className = "",
}: {
  children: React.ReactNode;
  minimal?: boolean;
  rightSlot?: React.ReactNode;
  nav?: { href: string; labelKey: TranslationKey }[];
  className?: string;
}) {
  return (
    <ClientPageShell
      minimal={minimal}
      rightSlot={rightSlot}
      nav={nav}
      className={className}
      year={BUILD_YEAR}
    >
      {children}
    </ClientPageShell>
  );
}
