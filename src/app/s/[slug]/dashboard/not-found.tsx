// src/app/s/[slug]/dashboard/not-found.tsx
//
// Step 4.4 — Not-found UI for the coach dashboard. Renders when the
// slug does not match any TestimonialSpace row.

import Link from "next/link";
import { SiteFooter, SiteHeader } from "@/app/_components/chrome";

export default function DashboardNotFound() {
  return (
    <div className="flex min-h-screen flex-col bg-[var(--background)] text-[var(--foreground)]">
      <SiteHeader variant="minimal" />
      <main className="mx-auto flex w-full max-w-2xl flex-1 items-center justify-center px-4 py-16 sm:px-6">
        <div className="w-full rounded-3xl border border-[var(--border)] bg-[var(--surface)] p-8 text-center shadow-[var(--shadow-soft)] sm:p-12">
          <div className="mx-auto mb-5 flex size-14 items-center justify-center rounded-2xl bg-[var(--surface-muted)] text-zinc-500 dark:text-zinc-400">
            <QuestionIcon className="size-7" />
          </div>
          <h1 className="text-2xl font-semibold tracking-tight text-[var(--foreground)]">
            Dashboard not found
          </h1>
          <p className="mx-auto mt-3 max-w-md text-sm leading-relaxed text-zinc-600 dark:text-zinc-400">
            We couldn&apos;t find a dashboard for that slug. The space may
            have been deleted, or the link may be wrong.
          </p>
          <div className="mt-7">
            <Link
              href="/"
              className="inline-flex items-center justify-center gap-2 rounded-lg bg-[var(--accent)] px-4 py-2.5 text-sm font-semibold text-white shadow-[var(--shadow-soft)] transition hover:bg-[var(--accent-hover)]"
            >
              Back to home
            </Link>
          </div>
        </div>
      </main>
      <SiteFooter />
    </div>
  );
}

function QuestionIcon({ className }: { className?: string }) {
  return (
    <svg
      className={className}
      viewBox="0 0 24 24"
      fill="none"
      aria-hidden="true"
    >
      <path
        d="M9.5 9a2.5 2.5 0 0 1 5 0c0 1.5-1.5 2-2 2.5s-1 1-1 2v.5"
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <circle cx="11.5" cy="17.5" r="1" fill="currentColor" />
      <circle
        cx="12"
        cy="12"
        r="9"
        stroke="currentColor"
        strokeWidth="1.8"
        opacity="0.4"
      />
    </svg>
  );
}
