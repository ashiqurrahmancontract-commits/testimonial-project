// src/app/_components/chrome.tsx
//
// Shared header + footer for the coach-facing pages (home, /created/[slug],
// /s/[slug]/dashboard). The public submission page uses a distinct
// site-chrome.tsx that is visitor-facing.
//
// Three variants are supported via `variant`:
//   "default"   — home / created / dashboard: app name + tagline + actions slot
//   "minimal"   — used on error / not-found states: app name only
//
// Sticky header, frosted backdrop, responsive (collapses actions on mobile).

import Link from "next/link";

type Variant = "default" | "minimal";

export function SiteHeader({
  variant = "default",
  rightSlot,
}: {
  variant?: Variant;
  rightSlot?: React.ReactNode;
}) {
  return (
    <header className="sticky top-0 z-20 border-b border-[var(--border)] bg-[color-mix(in_srgb,var(--surface)_85%,transparent)] backdrop-blur-md">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-4 px-4 sm:px-6">
        <Link
          href="/"
          className="group flex items-center gap-2.5"
          aria-label="Testimonial Spaces home"
        >
          <LogoMark className="size-7 text-[var(--accent)] transition group-hover:scale-105" />
          <div className="leading-tight">
            <p className="text-[0.95rem] font-semibold tracking-tight text-[var(--foreground)]">
              Testimonial Spaces
            </p>
            <p className="text-[11px] text-zinc-500 dark:text-zinc-400">
              {variant === "minimal" ? "Local coach mode" : "Collect · share · read"}
            </p>
          </div>
        </Link>
        {variant === "default" && (
          <div className="flex items-center gap-2 sm:gap-3">
            {rightSlot}
            <span className="hidden items-center gap-1.5 rounded-full border border-[var(--border)] bg-[var(--surface-muted)] px-2.5 py-1 text-[11px] font-medium text-zinc-600 sm:inline-flex dark:text-zinc-400">
              <span className="inline-block size-1.5 rounded-full bg-emerald-500" />
              Local · no sign-in
            </span>
          </div>
        )}
      </div>
    </header>
  );
}

export function SiteFooter() {
  return (
    <footer className="mt-16 border-t border-[var(--border)] bg-[var(--surface-muted)]">
      <div className="mx-auto flex max-w-6xl flex-col items-center justify-between gap-3 px-4 py-6 text-xs text-zinc-500 sm:flex-row sm:px-6 dark:text-zinc-400">
        <p>
          Testimonial Spaces · <span className="font-medium">v1</span>{" "}
          <span className="text-zinc-400 dark:text-zinc-500">
            (provisional, local-only)
          </span>
        </p>
        <p className="flex items-center gap-3">
          <span className="hidden sm:inline">Next.js · Prisma · SQLite</span>
          <Link
            href="/"
            className="transition hover:text-zinc-700 dark:hover:text-zinc-200"
          >
            Home
          </Link>
        </p>
      </div>
    </footer>
  );
}

function LogoMark({ className }: { className?: string }) {
  return (
    <svg
      className={className}
      viewBox="0 0 28 28"
      fill="none"
      aria-hidden="true"
    >
      <rect
        x="2.5"
        y="3.5"
        width="23"
        height="21"
        rx="4.5"
        fill="currentColor"
        opacity="0.12"
      />
      <rect
        x="2.5"
        y="3.5"
        width="23"
        height="21"
        rx="4.5"
        stroke="currentColor"
        strokeWidth="1.6"
      />
      <path
        d="M8 11.25h7.5M8 15h10.5M8 18.5h6"
        stroke="currentColor"
        strokeWidth="1.6"
        strokeLinecap="round"
      />
      <path
        d="M19 7.5l1.6 1.6a2 2 0 0 1 0 2.8l-1.6 1.6"
        stroke="currentColor"
        strokeWidth="1.6"
        strokeLinecap="round"
        strokeLinejoin="round"
        opacity="0.7"
      />
    </svg>
  );
}
