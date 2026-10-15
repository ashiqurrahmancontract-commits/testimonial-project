// src/app/s/[slug]/not-found.tsx
//
// Step 4.2 — Not-found UI for the public submission page. Renders when
// the slug does not match any TestimonialSpace row. Styled for visitors
// (matches the public-page chrome).

import Link from "next/link";

export default function PublicSpaceNotFound() {
  return (
    <div className="flex min-h-screen flex-col bg-[var(--background)] text-[var(--foreground)]">
      <header className="border-b border-[var(--border)] bg-[var(--surface)]">
        <div className="mx-auto flex h-16 max-w-3xl items-center px-4 sm:px-6">
          <Link
            href="/"
            className="flex items-center gap-2.5"
            aria-label="Testimonial Spaces home"
          >
            <LogoMark className="size-7 text-[var(--accent)]" />
            <span className="text-sm font-semibold tracking-tight text-[var(--foreground)]">
              Testimonial Spaces
            </span>
          </Link>
        </div>
      </header>

      <main className="mx-auto flex w-full max-w-xl flex-1 items-center justify-center px-4 py-16 sm:px-6">
        <div className="w-full rounded-3xl border border-[var(--border)] bg-[var(--surface)] p-8 text-center shadow-[var(--shadow-soft)] sm:p-12">
          <div className="mx-auto mb-5 flex size-14 items-center justify-center rounded-2xl bg-[var(--surface-muted)] text-zinc-500 dark:text-zinc-400">
            <QuestionIcon className="size-7" />
          </div>
          <h1 className="text-2xl font-semibold tracking-tight text-[var(--foreground)]">
            Space not found
          </h1>
          <p className="mx-auto mt-3 max-w-sm text-sm leading-relaxed text-zinc-600 dark:text-zinc-400">
            We couldn&apos;t find a testimonial space with that link. It may
            have been deleted, or the URL may be wrong.
          </p>
          <p className="mt-2 text-xs text-zinc-500 dark:text-zinc-400">
            If you got this link from a coach, please ask them to send you a
            fresh one.
          </p>
          <div className="mt-7 flex flex-col-reverse items-stretch justify-center gap-2 sm:flex-row sm:items-center">
            <Link
              href="/"
              className="inline-flex items-center justify-center gap-2 rounded-lg border border-[var(--border)] bg-[var(--surface)] px-4 py-2.5 text-sm font-medium text-[var(--foreground)] transition hover:bg-[var(--surface-muted)]"
            >
              Back to home
            </Link>
            <Link
              href="/"
              className="inline-flex items-center justify-center gap-2 rounded-lg bg-[var(--accent)] px-4 py-2.5 text-sm font-semibold text-white shadow-[var(--shadow-soft)] transition hover:bg-[var(--accent-hover)]"
            >
              Create a new space
            </Link>
          </div>
        </div>
      </main>
    </div>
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
        stroke="currentColor"
        strokeWidth="1.6"
      />
      <path
        d="M8 11.25h7.5M8 15h10.5M8 18.5h6"
        stroke="currentColor"
        strokeWidth="1.6"
        strokeLinecap="round"
      />
    </svg>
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
