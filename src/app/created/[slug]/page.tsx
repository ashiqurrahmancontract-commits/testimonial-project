// src/app/created/[slug]/page.tsx
//
// Step 3.8 — Success page shown after a coach creates a testimonial space.
// Server Component. Fetches the space by slug and renders confirmation +
// Copy/Visit actions. Renders not-found() if the slug does not exist.
//
// The Visit link points to /s/<slug> (built in Step 4). The Copy button is
// a Client Component (clipboard is browser-only).

import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { prisma } from "@/lib/db";
import { CopyVisitButtons } from "./_components/copy-visit-buttons";

type Params = { slug: string };

// Per-slug success page — must always read fresh DB. Opt out of static
// prerendering so Next.js doesn't try to pre-render this route at build
// time. With cacheComponents enabled, `dynamic` is disallowed; the
// supported opt-out is `instant = false` (blocking render).
export const instant = false;

export async function generateMetadata({
  params,
}: {
  params: Promise<Params>;
}): Promise<Metadata> {
  const { slug } = await params;
  const space = await prisma.testimonialSpace.findUnique({
    where: { slug },
    select: { title: true },
  });
  return {
    title: space
      ? `Space created · ${space.title}`
      : "Space not found · Testimonial Spaces",
  };
}

export default async function CreatedSpacePage({
  params,
}: {
  params: Promise<Params>;
}) {
  const { slug } = await params;
  const space = await prisma.testimonialSpace.findUnique({
    where: { slug },
    select: {
      id: true,
      title: true,
      custom_message: true,
      slug: true,
      created_at: true,
    },
  });

  if (!space) notFound();

  // Public URL: hard-coded to localhost per Q10 / FR-15. The Copy button
  // gets the same absolute URL the user will share.
  const publicUrl = `http://localhost:3000/s/${space.slug}`;

  return (
    <div className="flex min-h-screen flex-col bg-zinc-50 text-zinc-900 dark:bg-zinc-950 dark:text-zinc-50">
      {/* Header (matches src/app/page.tsx) */}
      <header className="sticky top-0 z-10 border-b border-zinc-200/80 bg-white/80 backdrop-blur dark:border-zinc-800/80 dark:bg-zinc-950/80">
        <div className="mx-auto flex h-16 max-w-5xl items-center justify-between px-4 sm:px-6">
          <Link href="/" className="flex items-center gap-2.5">
            <LogoMark className="size-7 text-zinc-900 dark:text-zinc-50" />
            <div className="leading-tight">
              <p className="text-sm font-semibold tracking-tight text-zinc-900 dark:text-zinc-50">
                Testimonial Spaces
              </p>
              <p className="text-[11px] text-zinc-500 dark:text-zinc-400">
                v1 · local coach
              </p>
            </div>
          </Link>
          <span className="hidden text-xs text-zinc-500 sm:inline dark:text-zinc-400">
            Next.js · Prisma · SQLite
          </span>
        </div>
      </header>

      <main className="mx-auto w-full max-w-3xl flex-1 px-4 py-10 sm:px-6 sm:py-14">
        {/* Hero confirmation */}
        <section className="mb-8 overflow-hidden rounded-2xl border border-emerald-200 bg-gradient-to-b from-emerald-50 to-white p-6 shadow-sm sm:p-8 dark:border-emerald-800/50 dark:from-emerald-950/30 dark:to-zinc-900">
          <div className="mb-5 flex size-12 items-center justify-center rounded-full bg-emerald-100 text-emerald-700 dark:bg-emerald-900/50 dark:text-emerald-300">
            <CheckIcon className="size-6" />
          </div>
          <h1 className="text-2xl font-semibold tracking-tight text-zinc-900 sm:text-3xl dark:text-zinc-50">
            Space created.
          </h1>
          <p className="mt-2 text-base text-zinc-600 dark:text-zinc-400">
            Share the link below to start collecting testimonials.
          </p>

          <div className="mt-6 border-t border-emerald-200/60 pt-5 dark:border-emerald-800/40">
            <h2 className="text-lg font-semibold text-zinc-900 dark:text-zinc-50">
              {space.title}
            </h2>
            {space.custom_message ? (
              <p className="mt-1.5 text-sm leading-relaxed text-zinc-600 dark:text-zinc-400">
                {space.custom_message}
              </p>
            ) : (
              <p className="mt-1.5 text-sm italic text-zinc-500 dark:text-zinc-500">
                No custom message.
              </p>
            )}
          </div>
        </section>

        {/* Public URL + Copy / Visit */}
        <section
          aria-label="Public URL and share actions"
          className="mb-8 rounded-2xl border border-zinc-200 bg-white p-5 shadow-sm sm:p-6 dark:border-zinc-800 dark:bg-zinc-900"
        >
          <h2 className="mb-3 text-sm font-medium text-zinc-700 dark:text-zinc-300">
            Public URL
          </h2>
          <div className="mb-4 overflow-hidden rounded-lg border border-zinc-200 bg-zinc-50 px-4 py-3 dark:border-zinc-800 dark:bg-zinc-950">
            <code
              aria-label={`Public URL: ${publicUrl}`}
              className="block break-all font-mono text-sm text-zinc-800 dark:text-zinc-200"
            >
              {publicUrl}
            </code>
          </div>

          <CopyVisitButtons url={publicUrl} />

          <p className="mt-4 text-xs text-zinc-500 dark:text-zinc-400">
            Slug:{" "}
            <code className="rounded bg-zinc-100 px-1.5 py-0.5 font-mono text-[0.75rem] text-zinc-700 dark:bg-zinc-800 dark:text-zinc-300">
              {space.slug}
            </code>
          </p>
        </section>

        {/* What's next */}
        <section>
          <h2 className="mb-3 text-sm font-medium text-zinc-700 dark:text-zinc-300">
            What&apos;s next?
          </h2>
          <ul className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <li>
              <Link
                href={`/s/${space.slug}`}
                className="group flex items-start gap-3 rounded-xl border border-zinc-200 bg-white p-4 transition hover:border-zinc-300 hover:shadow-sm dark:border-zinc-800 dark:bg-zinc-900 dark:hover:border-zinc-700"
              >
                <span className="mt-0.5 flex size-8 flex-none items-center justify-center rounded-lg bg-zinc-100 text-zinc-600 dark:bg-zinc-800 dark:text-zinc-300">
                  <LinkIcon className="size-4" />
                </span>
                <span className="min-w-0 flex-1">
                  <span className="block text-sm font-semibold text-zinc-900 group-hover:text-zinc-700 dark:text-zinc-50 dark:group-hover:text-zinc-200">
                    Submit a test testimonial
                  </span>
                  <span className="mt-0.5 block text-xs text-zinc-500 dark:text-zinc-400">
                    Open the public page and try the submission form.
                  </span>
                </span>
              </Link>
            </li>
            <li>
              <Link
                href="/"
                className="group flex items-start gap-3 rounded-xl border border-zinc-200 bg-white p-4 transition hover:border-zinc-300 hover:shadow-sm dark:border-zinc-800 dark:bg-zinc-900 dark:hover:border-zinc-700"
              >
                <span className="mt-0.5 flex size-8 flex-none items-center justify-center rounded-lg bg-zinc-100 text-zinc-600 dark:bg-zinc-800 dark:text-zinc-300">
                  <HomeIcon className="size-4" />
                </span>
                <span className="min-w-0 flex-1">
                  <span className="block text-sm font-semibold text-zinc-900 group-hover:text-zinc-700 dark:text-zinc-50 dark:group-hover:text-zinc-200">
                    Back to all spaces
                  </span>
                  <span className="mt-0.5 block text-xs text-zinc-500 dark:text-zinc-400">
                    See every space you&apos;ve created.
                  </span>
                </span>
              </Link>
            </li>
          </ul>
        </section>
      </main>

      <footer className="border-t border-zinc-200/80 bg-white/50 py-6 dark:border-zinc-800/80 dark:bg-zinc-950/50">
        <div className="mx-auto flex max-w-5xl flex-col items-center justify-between gap-2 px-4 text-xs text-zinc-500 sm:flex-row sm:px-6 dark:text-zinc-400">
          <p>Testimonial Spaces · v1 (provisional, local-only).</p>
          <p>
            <Link
              href="/"
              className="transition hover:text-zinc-700 dark:hover:text-zinc-200"
            >
              Home
            </Link>
          </p>
        </div>
      </footer>
    </div>
  );
}

// --- Icons (inline SVG, no deps) ------------------------------------------

function LogoMark({ className }: { className?: string }) {
  return (
    <svg
      className={className}
      viewBox="0 0 24 24"
      fill="none"
      aria-hidden="true"
    >
      <path
        d="M5 5.5C5 4.67 5.67 4 6.5 4h8.379a2 2 0 0 1 1.414.586l3.121 3.121a2 2 0 0 1 .586 1.414V18.5c0 .83-.67 1.5-1.5 1.5h-12c-.83 0-1.5-.67-1.5-1.5v-13Z"
        stroke="currentColor"
        strokeWidth="1.6"
      />
      <path
        d="M8 11h5M8 14.5h7M8 8h3"
        stroke="currentColor"
        strokeWidth="1.6"
        strokeLinecap="round"
      />
    </svg>
  );
}

function CheckIcon({ className }: { className?: string }) {
  return (
    <svg
      className={className}
      viewBox="0 0 20 20"
      fill="currentColor"
      aria-hidden="true"
    >
      <path
        fillRule="evenodd"
        d="M16.704 5.296a1 1 0 0 1 0 1.408l-7.997 8a1 1 0 0 1-1.408 0l-3.999-4a1 1 0 1 1 1.408-1.408L8 12.59l7.296-7.294a1 1 0 0 1 1.408 0Z"
        clipRule="evenodd"
      />
    </svg>
  );
}

function LinkIcon({ className }: { className?: string }) {
  return (
    <svg
      className={className}
      viewBox="0 0 20 20"
      fill="currentColor"
      aria-hidden="true"
    >
      <path
        fillRule="evenodd"
        d="M12.586 4.586a2 2 0 0 1 2.828 0l2.121 2.121a2 2 0 0 1 0 2.828l-1.414 1.414a1 1 0 0 1-1.414-1.414l1.414-1.414-2.121-2.121-1.414 1.414a1 1 0 0 1-1.414-1.414l1.414-1.414ZM9.121 8.707a3 3 0 0 1 4.243 0l1.414 1.414a3 3 0 0 1 0 4.243l-3.535 3.535a3 3 0 0 1-4.243 0L5.586 16.485a3 3 0 0 1 0-4.243l1.414-1.414a1 1 0 0 1 1.414 1.414L7 13.657l2.121 2.121 3.535-3.535a1 1 0 0 0 0-1.414l-1.414-1.414a1 1 0 0 0-1.414 0L8.414 10.828a1 1 0 0 1-1.414-1.414l2.121-2.121Z"
        clipRule="evenodd"
      />
    </svg>
  );
}

function HomeIcon({ className }: { className?: string }) {
  return (
    <svg
      className={className}
      viewBox="0 0 20 20"
      fill="currentColor"
      aria-hidden="true"
    >
      <path
        fillRule="evenodd"
        d="M9.293 2.293a1 1 0 0 1 1.414 0l7 7A1 1 0 0 1 17 11h-1v6a1 1 0 0 1-1 1h-3a1 1 0 0 1-1-1v-3h-2v3a1 1 0 0 1-1 1H6a1 1 0 0 1-1-1v-6H4a1 1 0 0 1-.707-1.707l7-7Z"
        clipRule="evenodd"
      />
    </svg>
  );
}
