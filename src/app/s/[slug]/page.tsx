// src/app/s/[slug]/page.tsx
//
// Step 4.2 — Public testimonial submission page (Server Component).
// Loads the TestimonialSpace by slug and renders the space header + the
// SubmitTestimonialForm client component. Renders notFound() if the slug
// does not exist (route-level not-found.tsx handles the UI).
//
// `instant = false` opts this dynamic route out of cacheComponents
// prerendering (the same opt-out used by /created/[slug] in Step 3.8).

import type { Metadata } from "next";
import { notFound } from "next/navigation";
import Link from "next/link";
import { prisma } from "@/lib/db";
import { billingStatusLabel, isSpaceAcceptingSubmissions } from "@/lib/billing";
import { SubmitTestimonialForm } from "./_components/submit-testimonial-form";

type Params = { slug: string };

export const instant = false;

export async function generateMetadata({
  params,
}: {
  params: Promise<Params>;
}): Promise<Metadata> {
  const { slug } = await params;
  const space = await prisma.testimonialSpace.findUnique({
    where: { slug },
    select: { title: true, custom_message: true },
  });
  if (!space) {
    return { title: "Space not found · Testimonial Spaces" };
  }
  // Trim the message so it doesn't blow up <meta description>.
  const desc = space.custom_message.slice(0, 160).replace(/\s+/g, " ");
  return {
    title: `${space.title} · Testimonial Spaces`,
    description: desc,
  };
}

export default async function PublicSpacePage({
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
      billing_status: true,
    },
  });
  if (!space) notFound();

  const dashboardHref = `/s/${space.slug}/dashboard`;
  const createdDate = formatDate(space.created_at);
  const accepting = isSpaceAcceptingSubmissions(space);

  return (
    <div className="flex min-h-screen flex-col bg-[var(--background)] text-[var(--foreground)]">
      {/* Minimal public header — just the brand. */}
      <header className="border-b border-[var(--border)] bg-[var(--surface)]">
        <div className="mx-auto flex h-16 max-w-3xl items-center justify-between px-4 sm:px-6">
          <Link
            href="/"
            className="group flex items-center gap-2.5"
            aria-label="Testimonial Spaces home"
          >
            <LogoMark className="size-7 text-[var(--accent)] transition group-hover:scale-105" />
            <span className="text-sm font-semibold tracking-tight text-[var(--foreground)]">
              Testimonial Spaces
            </span>
          </Link>
          <Link
            href={dashboardHref}
            className="text-[11px] font-medium text-zinc-500 transition hover:text-zinc-800 dark:text-zinc-400 dark:hover:text-zinc-200"
          >
            Coach view →
          </Link>
        </div>
      </header>

      <main className="mx-auto w-full max-w-3xl flex-1 px-4 py-8 sm:px-6 sm:py-12">
        {/* Hero — space title + coach's custom message. */}
        <section className="mb-8 overflow-hidden rounded-3xl border border-[var(--border)] bg-gradient-to-br from-[var(--surface)] via-[var(--surface-muted)] to-[color-mix(in_srgb,var(--accent)_6%,var(--surface))] p-6 shadow-[var(--shadow-soft)] sm:p-10">
          <p className="mb-3 inline-flex items-center gap-1.5 rounded-full border border-[var(--border)] bg-[var(--surface)] px-3 py-1 text-[11px] font-medium text-zinc-600 shadow-[var(--shadow-soft)] dark:text-zinc-400">
            <SparkIcon className="size-3" />
            A testimonial space
          </p>
          <h1 className="text-2xl font-semibold tracking-tight text-[var(--foreground)] sm:text-3xl lg:text-4xl">
            {space.title}
          </h1>
          <p className="mt-4 whitespace-pre-line text-base leading-relaxed text-zinc-700 sm:text-lg dark:text-zinc-300">
            {space.custom_message}
          </p>
          <p className="mt-5 text-[11px] text-zinc-500 dark:text-zinc-400">
            Opened {createdDate}
          </p>
        </section>

        {accepting ? (
          <>
            <SubmitTestimonialForm
              slug={space.slug}
              spaceTitle={space.title}
              dashboardHref={dashboardHref}
            />
            <p className="mt-8 text-center text-[11px] text-zinc-500 dark:text-zinc-400">
              By submitting, your name and message will be shared with the coach.
            </p>
          </>
        ) : (
          <UnavailableNotice
            spaceId={space.id}
            statusLabel={billingStatusLabel(space.billing_status)}
          />
        )}
      </main>

      <footer className="border-t border-[var(--border)] bg-[var(--surface-muted)]">
        <div className="mx-auto flex max-w-3xl flex-col items-center justify-between gap-2 px-4 py-5 text-[11px] text-zinc-500 sm:flex-row sm:px-6 dark:text-zinc-400">
          <p>Testimonial Spaces · v1</p>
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

// --- Date helper ----------------------------------------------------------

const LONG_DATE = new Intl.DateTimeFormat("en-US", {
  year: "numeric",
  month: "long",
  day: "numeric",
  timeZone: "UTC",
});

function formatDate(d: Date): string {
  return LONG_DATE.format(d);
}

// --- Unavailable notice ---------------------------------------------------

function UnavailableNotice({
  spaceId,
  statusLabel,
}: {
  spaceId: string;
  statusLabel: string;
}) {
  return (
    <div
      role="status"
      className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-6 shadow-[var(--shadow-elevated)] sm:p-8"
    >
      <div className="flex items-start gap-4">
        <span className="flex size-12 flex-none items-center justify-center rounded-2xl bg-[var(--warning-soft)] text-[var(--warning)]">
          <LockIcon className="size-6" />
        </span>
        <div className="min-w-0 flex-1">
          <h2 className="text-lg font-semibold text-[var(--foreground)] sm:text-xl">
            Submissions are paused
          </h2>
          <p className="mt-1 text-sm leading-relaxed text-zinc-600 dark:text-zinc-400">
            This space is currently <span className="font-semibold text-[var(--foreground)]">{statusLabel}</span>.
            New submissions are not being accepted. If you are the coach, you
            can activate billing to open the form again.
          </p>
          <div className="mt-5 flex flex-wrap gap-2">
            <Link
              href={`/billing?space=${encodeURIComponent(spaceId)}`}
              className="inline-flex items-center gap-2 rounded-lg bg-[var(--accent)] px-4 py-2.5 text-sm font-semibold text-white shadow-[var(--shadow-soft)] transition hover:bg-[var(--accent-hover)]"
            >
              Activate billing
            </Link>
            <Link
              href="/"
              className="inline-flex items-center gap-2 rounded-lg border border-[var(--border)] bg-[var(--surface)] px-4 py-2.5 text-sm font-medium text-[var(--foreground)] transition hover:bg-[var(--surface-muted)]"
            >
              Back to home
            </Link>
          </div>
        </div>
      </div>
    </div>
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
    </svg>
  );
}

function SparkIcon({ className }: { className?: string }) {
  return (
    <svg
      className={className}
      viewBox="0 0 20 20"
      fill="currentColor"
      aria-hidden="true"
    >
      <path
        fillRule="evenodd"
        d="M10 1.5a.75.75 0 0 1 .728.568l1.07 3.778 3.778 1.07a.75.75 0 0 1 0 1.456l-3.778 1.07-1.07 3.778a.75.75 0 0 1-1.456 0l-1.07-3.778-3.778-1.07a.75.75 0 0 1 0-1.456l3.778-1.07 1.07-3.778A.75.75 0 0 1 10 1.5Z"
        clipRule="evenodd"
      />
    </svg>
  );
}

function LockIcon({ className }: { className?: string }) {
  return (
    <svg
      className={className}
      viewBox="0 0 24 24"
      fill="none"
      aria-hidden="true"
    >
      <path
        d="M8 10V8a4 4 0 1 1 8 0v2"
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinecap="round"
      />
      <rect
        x="5.5"
        y="10.5"
        width="13"
        height="9"
        rx="2"
        stroke="currentColor"
        strokeWidth="1.8"
      />
    </svg>
  );
}
