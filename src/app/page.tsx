// src/app/page.tsx
//
// Coach home page (Server Component). Renders the app header, a hero
// section with the inline create-space form, the coach's spaces grid,
// and the shared footer. Reads TestimonialSpace rows directly from the
// DB. Handles DB-throws with an inline error banner so the rest of the
// page still renders.
//
// Step 4.0 — visual polish: tighter typography hierarchy, refined card
// hover states, subtle hero gradient, professional empty state.

import type { Metadata } from "next";
import Link from "next/link";
import { prisma } from "@/lib/db";
import { SiteFooter, SiteHeader } from "./_components/chrome";
import { CreateSpaceForm } from "./_components/create-space-form";

export const metadata: Metadata = {
  title: "Coach home · Testimonial Spaces",
  description:
    "Create shareable testimonial spaces for your courses and programs. Read what people write.",
};

const DATE_FMT = new Intl.DateTimeFormat("en-US", {
  year: "numeric",
  month: "short",
  day: "numeric",
  hour: "numeric",
  minute: "2-digit",
  hour12: true,
  timeZone: "UTC",
});

function formatDateUTC(d: Date): string {
  return `${DATE_FMT.format(d)} UTC`;
}

type SpaceWithCount = Awaited<
  ReturnType<typeof prisma.testimonialSpace.findMany>
>[number] & {
  _count: { testimonials: number };
};

async function loadSpaces(): Promise<
  { ok: true; spaces: SpaceWithCount[] } | { ok: false; error: string }
> {
  try {
    const spaces = await prisma.testimonialSpace.findMany({
      orderBy: { created_at: "desc" },
      include: { _count: { select: { testimonials: true } } },
    });
    return { ok: true, spaces: spaces as SpaceWithCount[] };
  } catch (e) {
    console.error("Failed to load spaces for home page:", e);
    return { ok: false, error: "Couldn't load your spaces from the database." };
  }
}

export default async function HomePage() {
  const result = await loadSpaces();
  const spaces = result.ok ? result.spaces : [];
  const isEmpty = result.ok && spaces.length === 0;
  const totalTestimonials = result.ok
    ? spaces.reduce((acc, s) => acc + s._count.testimonials, 0)
    : 0;

  return (
    <div className="flex min-h-screen flex-col bg-[var(--background)] text-[var(--foreground)]">
      <SiteHeader variant="default" />

      <main className="mx-auto w-full max-w-6xl flex-1 px-4 pb-16 pt-8 sm:px-6 sm:pt-12">
        {/* DB error banner — still renders the rest of the page. */}
        {!result.ok && (
          <div
            role="alert"
            className="mb-8 flex items-start gap-3 rounded-2xl border border-[color-mix(in_srgb,var(--danger)_25%,var(--border))] bg-[var(--danger-soft)] p-4 text-sm text-[var(--danger)]"
          >
            <AlertIcon className="mt-0.5 size-5 flex-none" />
            <div>
              <p className="font-medium">{result.error}</p>
              <p className="mt-0.5 opacity-80">
                The rest of the page is still available. Refresh to try again.
              </p>
            </div>
          </div>
        )}

        {/* Hero */}
        <section className="relative mb-10 overflow-hidden rounded-3xl border border-[var(--border)] bg-gradient-to-br from-[var(--surface)] via-[var(--surface-muted)] to-[color-mix(in_srgb,var(--accent)_6%,var(--surface))] p-6 sm:mb-14 sm:p-10">
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -right-16 -top-16 size-64 rounded-full bg-[color-mix(in_srgb,var(--accent)_10%,transparent)] blur-3xl"
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -bottom-20 -left-10 size-56 rounded-full bg-[color-mix(in_srgb,var(--accent)_7%,transparent)] blur-3xl"
          />

          <div className="relative grid items-start gap-8 lg:grid-cols-[1.4fr_1fr]">
            <div>
              <p className="mb-3 inline-flex items-center gap-1.5 rounded-full border border-[var(--border)] bg-[var(--surface)] px-3 py-1 text-xs font-medium text-zinc-600 shadow-[var(--shadow-soft)] dark:text-zinc-400">
                <span className="inline-block size-1.5 rounded-full bg-emerald-500" />
                Local coach mode · no sign-in
              </p>
              <h1 className="text-3xl font-semibold tracking-tight text-[var(--foreground)] sm:text-4xl lg:text-5xl">
                Collect testimonials{" "}
                <span className="text-[var(--accent)]">from your learners.</span>
              </h1>
              <p className="mt-3 max-w-xl text-base leading-relaxed text-zinc-600 sm:text-lg dark:text-zinc-400">
                Create a shareable space for a course, coaching program, or
                learning experience. Share the link. Read what people write.
              </p>

              {/* Stats — only when there are spaces. */}
              {!isEmpty && result.ok && (
                <dl className="mt-6 flex flex-wrap items-center gap-x-6 gap-y-3 text-sm">
                  <Stat
                    label="Spaces"
                    value={String(spaces.length)}
                  />
                  <span className="h-4 w-px bg-[var(--border)]" aria-hidden />
                  <Stat
                    label="Testimonials"
                    value={String(totalTestimonials)}
                  />
                  <span className="h-4 w-px bg-[var(--border)]" aria-hidden />
                  <Stat
                    label="Latest"
                    value={formatDateUTC(spaces[0].created_at).split(",")[0]}
                  />
                </dl>
              )}
            </div>

            {/* Form panel — visually distinct card on the right. */}
            <div className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-1 shadow-[var(--shadow-elevated)]">
              <div className="rounded-xl bg-[var(--surface-muted)] p-5 sm:p-6">
                {isEmpty ? (
                  <>
                    <p className="text-sm font-semibold text-[var(--foreground)]">
                      Create your first space
                    </p>
                    <p className="mt-1 text-xs text-zinc-600 dark:text-zinc-400">
                      Takes about 30 seconds.
                    </p>
                    <div className="mt-4">
                      <CreateSpaceForm variant="empty" />
                    </div>
                  </>
                ) : (
                  <CreateSpaceForm variant="list" />
                )}
              </div>
            </div>
          </div>
        </section>

        {/* Spaces list */}
        {isEmpty ? (
          <EmptyState />
        ) : (
          <section>
            <div className="mb-4 flex items-baseline justify-between">
              <div>
                <h2 className="text-lg font-semibold tracking-tight text-[var(--foreground)]">
                  Your spaces
                </h2>
                <p className="mt-0.5 text-sm text-zinc-500 dark:text-zinc-400">
                  Each space has its own public URL and dashboard.
                </p>
              </div>
              <span className="text-sm text-zinc-500 dark:text-zinc-400">
                {spaces.length === 1
                  ? "1 space"
                  : `${spaces.length} spaces`}
              </span>
            </div>

            <ul className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
              {spaces.map((space) => (
                <li key={space.id}>
                  <SpaceCard space={space} />
                </li>
              ))}
            </ul>
          </section>
        )}
      </main>

      <SiteFooter />
    </div>
  );
}

// --- Sub-components --------------------------------------------------------

function Stat({ label, value }: { label: string; value: string }) {
  return (
    <div>
      <dt className="text-[11px] font-medium uppercase tracking-wider text-zinc-500 dark:text-zinc-400">
        {label}
      </dt>
      <dd className="mt-0.5 font-mono text-base font-semibold text-[var(--foreground)]">
        {value}
      </dd>
    </div>
  );
}

// --- Space card ------------------------------------------------------------

function SpaceCard({ space }: { space: SpaceWithCount }) {
  const count = space._count.testimonials;
  const publicHref = `/s/${space.slug}`;
  const dashboardHref = `/s/${space.slug}/dashboard`;

  return (
    <article className="group relative flex h-full flex-col rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-5 shadow-[var(--shadow-soft)] transition-all hover:-translate-y-0.5 hover:border-[var(--border-strong)] hover:shadow-[var(--shadow-elevated)]">
      <header className="mb-2 flex items-start justify-between gap-3">
        <h3 className="line-clamp-2 text-base font-semibold text-[var(--foreground)]">
          {space.title}
        </h3>
        <span className="flex-none rounded-full border border-[var(--border)] bg-[var(--surface-muted)] px-2 py-0.5 text-[11px] font-medium text-zinc-600 dark:text-zinc-400">
          {count === 1 ? "1 testimonial" : `${count} testimonials`}
        </span>
      </header>

      {space.custom_message ? (
        <p className="mb-4 line-clamp-3 text-sm leading-relaxed text-zinc-600 dark:text-zinc-400">
          {space.custom_message}
        </p>
      ) : (
        <p className="mb-4 text-sm italic text-zinc-400 dark:text-zinc-500">
          No custom message.
        </p>
      )}

      <div className="mt-auto space-y-1.5 border-t border-[var(--border)] pt-3 text-xs">
        <div className="flex items-center justify-between gap-2">
          <span className="text-zinc-500 dark:text-zinc-400">Public URL</span>
          <code
            className="truncate rounded bg-[var(--surface-muted)] px-1.5 py-0.5 font-mono text-[0.72rem] text-[var(--foreground)]"
            title={publicHref}
          >
            {publicHref}
          </code>
        </div>
        <div className="flex items-center justify-between gap-2">
          <span className="text-zinc-500 dark:text-zinc-400">Created</span>
          <span className="font-mono text-zinc-700 dark:text-zinc-300">
            {formatDateUTC(space.created_at)}
          </span>
        </div>
      </div>

      <div className="mt-4 flex flex-wrap gap-2">
        <Link
          href={publicHref}
          className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-lg border border-[var(--border)] bg-[var(--surface)] px-3 py-2 text-sm font-medium text-[var(--foreground)] transition hover:bg-[var(--surface-muted)]"
        >
          <ExternalIcon className="size-3.5" />
          View public
        </Link>
        <Link
          href={dashboardHref}
          className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-lg bg-[var(--accent)] px-3 py-2 text-sm font-medium text-white shadow-[var(--shadow-soft)] transition hover:bg-[var(--accent-hover)]"
        >
          <ChartIcon className="size-3.5" />
          Dashboard
        </Link>
      </div>
    </article>
  );
}

// --- Empty state -----------------------------------------------------------

function EmptyState() {
  return (
    <section className="rounded-3xl border border-dashed border-[var(--border-strong)] bg-[var(--surface)] p-10 text-center sm:p-14">
      <div className="mx-auto mb-4 flex size-14 items-center justify-center rounded-2xl bg-[var(--accent-soft)] text-[var(--accent)]">
        <LogoMark className="size-7" />
      </div>
      <h2 className="text-lg font-semibold text-[var(--foreground)]">
        No spaces yet
      </h2>
      <p className="mx-auto mt-2 max-w-md text-sm leading-relaxed text-zinc-600 dark:text-zinc-400">
        Use the form above to create your first testimonial space. Each space
        gets its own public URL and a private dashboard for reading what
        people write.
      </p>
      <ul className="mx-auto mt-6 grid max-w-2xl grid-cols-1 gap-3 text-left sm:grid-cols-3">
        <Hint
          n="1"
          title="Create"
          body="Give the space a title and a short prompt."
        />
        <Hint
          n="2"
          title="Share"
          body="Send the public URL to your learners."
        />
        <Hint
          n="3"
          title="Read"
          body="Open the dashboard to see every submission."
        />
      </ul>
    </section>
  );
}

function Hint({ n, title, body }: { n: string; title: string; body: string }) {
  return (
    <li className="rounded-xl border border-[var(--border)] bg-[var(--surface-muted)] p-4">
      <p className="font-mono text-[11px] font-semibold text-[var(--accent)]">
        Step {n}
      </p>
      <p className="mt-1 text-sm font-semibold text-[var(--foreground)]">
        {title}
      </p>
      <p className="mt-0.5 text-xs text-zinc-600 dark:text-zinc-400">{body}</p>
    </li>
  );
}

// --- Icons (inline SVG, no deps) ------------------------------------------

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

function AlertIcon({ className }: { className?: string }) {
  return (
    <svg
      className={className}
      viewBox="0 0 20 20"
      fill="currentColor"
      aria-hidden="true"
    >
      <path
        fillRule="evenodd"
        d="M8.485 2.495c.673-1.167 2.357-1.167 3.03 0l6.28 10.875c.673 1.167-.17 2.625-1.516 2.625H3.72c-1.347 0-2.189-1.458-1.515-2.625L8.485 2.495ZM10 6a1 1 0 0 1 1 1v3a1 1 0 1 1-2 0V7a1 1 0 0 1 1-1Zm0 8a1 1 0 1 0 0-2 1 1 0 0 0 0 2Z"
        clipRule="evenodd"
      />
    </svg>
  );
}

function ExternalIcon({ className }: { className?: string }) {
  return (
    <svg
      className={className}
      viewBox="0 0 20 20"
      fill="currentColor"
      aria-hidden="true"
    >
      <path
        fillRule="evenodd"
        d="M4.25 5.5a.75.75 0 0 0-.75.75v8.5c0 .414.336.75.75.75h8.5a.75.75 0 0 0 .75-.75v-4a1 1 0 1 1 2 0v4A2.75 2.75 0 0 1 12.75 17h-8.5A2.75 2.75 0 0 1 1.5 14.25v-8.5A2.75 2.75 0 0 1 4.25 3h4a1 1 0 1 1 0 2h-4Zm5.97-3.03a.75.75 0 0 1 .75-.75h5.5a.75.75 0 0 1 .75.75v5.5a.75.75 0 0 1-1.5 0V4.56l-5.97 5.97a.75.75 0 1 1-1.06-1.06l5.97-5.97h-3.69a.75.75 0 0 1-.75-.75Z"
        clipRule="evenodd"
      />
    </svg>
  );
}

function ChartIcon({ className }: { className?: string }) {
  return (
    <svg
      className={className}
      viewBox="0 0 20 20"
      fill="currentColor"
      aria-hidden="true"
    >
      <path
        fillRule="evenodd"
        d="M3 3.75A.75.75 0 0 1 3.75 3h1.5a.75.75 0 0 1 .75.75v12.5a.75.75 0 0 1-.75.75h-1.5A.75.75 0 0 1 3 16.25V3.75Zm5 4a.75.75 0 0 1 .75-.75h1.5a.75.75 0 0 1 .75.75v8.5a.75.75 0 0 1-.75.75h-1.5A.75.75 0 0 1 8 16.25v-8.5Zm5-2.5a.75.75 0 0 1 .75-.75h1.5a.75.75 0 0 1 .75.75v11a.75.75 0 0 1-.75.75h-1.5a.75.75 0 0 1-.75-.75v-11Z"
        clipRule="evenodd"
      />
    </svg>
  );
}
