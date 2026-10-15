// src/app/created/[slug]/not-found.tsx
//
// Step 3.8 — Not-found UI for the success route. Renders when the slug in
// the URL does not match any TestimonialSpace row. Mirrors the home page's
// empty-state style for visual consistency.

import Link from "next/link";

export default function CreatedNotFound() {
  return (
    <div className="flex min-h-screen flex-col bg-zinc-50 text-zinc-900 dark:bg-zinc-950 dark:text-zinc-50">
      <header className="border-b border-zinc-200/80 bg-white/80 backdrop-blur dark:border-zinc-800/80 dark:bg-zinc-950/80">
        <div className="mx-auto flex h-16 max-w-5xl items-center px-4 sm:px-6">
          <Link href="/" className="flex items-center gap-2.5">
            <span className="text-sm font-semibold tracking-tight text-zinc-900 dark:text-zinc-50">
              Testimonial Spaces
            </span>
          </Link>
        </div>
      </header>

      <main className="mx-auto flex w-full max-w-2xl flex-1 items-center justify-center px-4 py-16 sm:px-6">
        <div className="w-full rounded-2xl border border-dashed border-zinc-300 bg-white/60 p-10 text-center dark:border-zinc-700 dark:bg-zinc-900/40">
          <div className="mx-auto mb-4 flex size-12 items-center justify-center rounded-full bg-zinc-100 text-zinc-500 dark:bg-zinc-800 dark:text-zinc-400">
            <QuestionIcon className="size-6" />
          </div>
          <h1 className="text-xl font-semibold text-zinc-900 dark:text-zinc-50">
            Space not found
          </h1>
          <p className="mx-auto mt-2 max-w-md text-sm text-zinc-600 dark:text-zinc-400">
            We couldn&apos;t find a testimonial space with that slug. It may
            have been deleted, or the link may be wrong.
          </p>
          <div className="mt-6 flex justify-center">
            <Link
              href="/"
              className="inline-flex items-center gap-2 rounded-lg bg-zinc-900 px-4 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-zinc-800 focus:outline-none focus:ring-2 focus:ring-zinc-900 focus:ring-offset-2 dark:bg-zinc-50 dark:text-zinc-900 dark:hover:bg-white dark:focus:ring-zinc-300 dark:focus:ring-offset-zinc-900"
            >
              Back to home
            </Link>
          </div>
        </div>
      </main>
    </div>
  );
}

function QuestionIcon({ className }: { className?: string }) {
  return (
    <svg
      className={className}
      viewBox="0 0 20 20"
      fill="currentColor"
      aria-hidden="true"
    >
      <path
        fillRule="evenodd"
        d="M18 10a8 8 0 1 1-16 0 8 8 0 0 1 16 0Zm-9.25 3a1.25 1.25 0 1 1 2.5 0 1.25 1.25 0 0 1-2.5 0Zm.75-7.5a2.5 2.5 0 0 0-2.5 2.5 1 1 0 1 0 2 0 .5.5 0 0 1 .5-.5h.5a1.5 1.5 0 0 1 1.5 1.5c0 .65-.42.95-.78 1.13-.36.18-.72.42-.72 1.12V12a1 1 0 1 0 2 0v-.07c.13-.43.4-.69.74-.86.66-.34 1.26-.94 1.26-2.07a3.5 3.5 0 0 0-3.5-3.5h-.5Z"
        clipRule="evenodd"
      />
    </svg>
  );
}
