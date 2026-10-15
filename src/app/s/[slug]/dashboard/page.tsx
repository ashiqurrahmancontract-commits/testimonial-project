// src/app/s/[slug]/dashboard/page.tsx
//
// Step 4.4 — Coach dashboard for a single TestimonialSpace (Server Component).
// Loads the space + its testimonials (newest first), computes the summary
// line (count + average rating per Q11), and renders the list. Renders
// notFound() if the slug does not exist.
//
// `instant = false` opts this dynamic route out of cacheComponents
// prerendering (same opt-out as /created/[slug] and /s/[slug]).
//
// The per-testimonial Edit affordance (Q5) is wired through the
// DashboardList client component, which calls PATCH
// /api/testimonials/[id].

import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { prisma } from "@/lib/db";
import { billingStatusLabel } from "@/lib/billing";
import { SiteFooter, SiteHeader } from "@/app/_components/chrome";
import { DashboardList } from "./_components/dashboard-list";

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
    select: { title: true },
  });
  return {
    title: space
      ? `Dashboard · ${space.title}`
      : "Dashboard · Testimonial Spaces",
  };
}

type TestimonialRow = {
  id: string;
  author_name: string;
  content: string;
  rating: number | null;
  created_at: Date;
  updated_at: Date;
};

async function loadDashboard(slug: string): Promise<
  | {
      ok: true;
      space: {
        id: string;
        title: string;
        custom_message: string;
        slug: string;
        created_at: Date;
        billing_status: "FREE" | "ACTIVE" | "PAST_DUE" | "CANCELED";
      };
      testimonials: TestimonialRow[];
    }
  | { ok: false; error: string }
> {
  try {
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
    if (!space) {
      // Treat as 404 via notFound() in the caller.
      return { ok: true, space: null as never, testimonials: [] };
    }
    const testimonials = await prisma.testimonial.findMany({
      where: { space_id: space.id },
      orderBy: { created_at: "desc" },
      select: {
        id: true,
        author_name: true,
        content: true,
        rating: true,
        created_at: true,
        updated_at: true,
      },
    });
    return { ok: true, space, testimonials };
  } catch (e) {
    console.error("Failed to load dashboard for slug", slug, e);
    return { ok: false, error: "Couldn't load the dashboard from the database." };
  }
}

function computeSummary(testimonials: TestimonialRow[]) {
  const total = testimonials.length;
  const rated = testimonials.filter((t) => t.rating != null);
  const avg =
    rated.length === 0
      ? null
      : rated.reduce((acc, t) => acc + (t.rating as number), 0) / rated.length;
  return { total, ratedCount: rated.length, avg };
}

export default async function DashboardPage({
  params,
}: {
  params: Promise<Params>;
}) {
  const { slug } = await params;
  const result = await loadDashboard(slug);

  // DB error path — render the chrome + an error card.
  if (!result.ok) {
    return (
      <Shell slug={slug}>
        <ErrorCard message={result.error} />
      </Shell>
    );
  }

  // 404 — the space doesn't exist.
  if (!("space" in result) || !result.space) {
    notFound();
  }

  const { space, testimonials } = result;
  const summary = computeSummary(testimonials);
  const publicHref = `/s/${space.slug}`;

  return (
    <Shell slug={space.slug}>
      {/* Billing banner — only when not in ACTIVE state. */}
      <BillingBanner
        spaceId={space.id}
        status={space.billing_status}
        statusLabel={billingStatusLabel(space.billing_status)}
      />

      {/* Header strip: title + actions */}
      <section className="mb-6 flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div className="min-w-0">
          <Link
            href="/"
            className="text-[11px] font-medium text-zinc-500 transition hover:text-zinc-800 dark:text-zinc-400 dark:hover:text-zinc-200"
          >
            ← All spaces
          </Link>
          <h1 className="mt-1 truncate text-2xl font-semibold tracking-tight text-[var(--foreground)] sm:text-3xl">
            {space.title}
          </h1>
          <p className="mt-1 line-clamp-2 max-w-2xl text-sm text-zinc-600 dark:text-zinc-400">
            {space.custom_message}
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <Link
            href={publicHref}
            className="inline-flex items-center gap-1.5 rounded-lg border border-[var(--border)] bg-[var(--surface)] px-3 py-2 text-sm font-medium text-[var(--foreground)] transition hover:bg-[var(--surface-muted)]"
          >
            <ExternalIcon className="size-3.5" />
            View public
          </Link>
          <a
            href={`/s/${space.slug}`}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 rounded-lg bg-[var(--accent)] px-3 py-2 text-sm font-semibold text-white shadow-[var(--shadow-soft)] transition hover:bg-[var(--accent-hover)]"
          >
            <ExternalIcon className="size-3.5" />
            Open public
          </a>
        </div>
      </section>

      {/* Summary cards (Q11) */}
      <section
        aria-label="Summary"
        className="mb-8 grid grid-cols-1 gap-3 sm:grid-cols-3"
      >
        <SummaryCard
          label="Total testimonials"
          value={summary.total.toString()}
          hint={
            summary.total === 0
              ? "No submissions yet"
              : summary.total === 1
                ? "1 submission so far"
                : `${summary.total} submissions so far`
          }
          tone="neutral"
        />
        <SummaryCard
          label="Average rating"
          value={summary.avg == null ? "—" : summary.avg.toFixed(1)}
          hint={
            summary.avg == null
              ? "No ratings yet"
              : `${summary.ratedCount} of ${summary.total} rated`
          }
          tone="accent"
          visual={
            summary.avg != null ? (
              <StarsRow value={Math.round(summary.avg)} />
            ) : null
          }
        />
        <SummaryCard
          label="Latest"
          value={
            testimonials[0]
              ? formatRelative(testimonials[0].created_at)
              : "—"
          }
          hint={
            testimonials[0]
              ? formatFullDate(testimonials[0].created_at)
              : "Awaiting the first one"
          }
          tone="neutral"
        />
      </section>

      {/* List */}
      <section aria-label="Testimonials">
        <div className="mb-4 flex items-baseline justify-between">
          <h2 className="text-base font-semibold tracking-tight text-[var(--foreground)]">
            Testimonials
          </h2>
          <span className="text-xs text-zinc-500 dark:text-zinc-400">
            Newest first
          </span>
        </div>

        {testimonials.length === 0 ? (
          <EmptyState publicHref={publicHref} />
        ) : (
          <DashboardList
            slug={space.slug}
            initialTestimonials={testimonials.map((t) => ({
              ...t,
              created_at: t.created_at.toISOString(),
              updated_at: t.updated_at.toISOString(),
            }))}
          />
        )}
      </section>
    </Shell>
  );
}

// --- Page shell ------------------------------------------------------------

function Shell({
  slug,
  children,
}: {
  slug: string;
  children: React.ReactNode;
}) {
  return (
    <div className="flex min-h-screen flex-col bg-[var(--background)] text-[var(--foreground)]">
      <SiteHeader
        variant="default"
        rightSlot={
          <Link
            href={`/s/${slug}/dashboard`}
            className="hidden items-center gap-1.5 rounded-lg border border-[var(--border)] bg-[var(--surface)] px-2.5 py-1.5 text-[11px] font-medium text-[var(--foreground)] transition hover:bg-[var(--surface-muted)] sm:inline-flex"
          >
            <ChartIcon className="size-3" />
            Dashboard
          </Link>
        }
      />
      <main className="mx-auto w-full max-w-5xl flex-1 px-4 pb-16 pt-8 sm:px-6 sm:pt-10">
        {children}
      </main>
      <SiteFooter />
    </div>
  );
}

function ErrorCard({ message }: { message: string }) {
  return (
    <div
      role="alert"
      className="flex items-start gap-3 rounded-2xl border border-[color-mix(in_srgb,var(--danger)_25%,var(--border))] bg-[var(--danger-soft)] p-4 text-sm text-[var(--danger)]"
    >
      <span className="font-semibold">Error:</span>
      <span>{message}</span>
    </div>
  );
}

function BillingBanner({
  spaceId,
  status,
  statusLabel,
}: {
  spaceId: string;
  status: "FREE" | "ACTIVE" | "PAST_DUE" | "CANCELED";
  statusLabel: string;
}) {
  if (status === "ACTIVE") return null;
  const billingHref = `/billing?space=${encodeURIComponent(spaceId)}`;
  const isWarning = status === "PAST_DUE" || status === "CANCELED";
  const tone = isWarning
    ? {
        bg: "bg-[var(--warning-soft)]",
        fg: "text-[var(--warning)]",
        body:
          status === "PAST_DUE"
            ? "New submissions are paused. Update your card from the Stripe customer portal to resume."
            : "Your subscription was canceled. Existing testimonials are still readable below, but new submissions are paused.",
        cta: status === "PAST_DUE" ? "Update payment method" : "Reactivate Pro",
      }
    : {
        bg: "bg-[var(--accent-soft)]",
        fg: "text-[var(--accent-soft-fg)]",
        body:
          "This space is on the free preview. New submissions are paused. Activate Pro to open the public form.",
        cta: "Activate Pro",
      };
  return (
    <div
      role="status"
      className={`mb-6 flex flex-col gap-3 rounded-2xl border border-[var(--border)] ${tone.bg} p-4 sm:flex-row sm:items-center sm:justify-between`}
    >
      <div className="flex items-start gap-3">
        <span
          className={`mt-0.5 flex-none ${tone.fg}`}
          aria-hidden="true"
        >
          <BillingIcon className="size-5" />
        </span>
        <div className={tone.fg}>
          <p className="text-sm font-semibold">
            Billing: <span className="font-mono">{statusLabel}</span>
          </p>
          <p className="mt-0.5 text-xs leading-relaxed text-zinc-700 dark:text-zinc-300">{tone.body}</p>
        </div>
      </div>
      <Link
        href={billingHref}
        className="inline-flex items-center justify-center gap-2 rounded-lg bg-[var(--accent)] px-3.5 py-2 text-sm font-semibold text-white shadow-[var(--shadow-soft)] transition hover:bg-[var(--accent-hover)]"
      >
        {tone.cta}
      </Link>
    </div>
  );
}

function BillingIcon({ className }: { className?: string }) {
  return (
    <svg
      className={className}
      viewBox="0 0 24 24"
      fill="none"
      aria-hidden="true"
    >
      <rect
        x="3.5"
        y="6.5"
        width="17"
        height="12"
        rx="2.5"
        stroke="currentColor"
        strokeWidth="1.8"
      />
      <path
        d="M3.5 10.5h17"
        stroke="currentColor"
        strokeWidth="1.8"
      />
    </svg>
  );
}

function SummaryCard({
  label,
  value,
  hint,
  tone,
  visual,
}: {
  label: string;
  value: string;
  hint?: string;
  tone: "neutral" | "accent";
  visual?: React.ReactNode;
}) {
  return (
    <div
      className={
        tone === "accent"
          ? "rounded-2xl border border-[var(--border)] bg-gradient-to-br from-[var(--accent-soft)] to-[var(--surface)] p-4 shadow-[var(--shadow-soft)]"
          : "rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-4 shadow-[var(--shadow-soft)]"
      }
    >
      <p className="text-[11px] font-medium uppercase tracking-wider text-zinc-500 dark:text-zinc-400">
        {label}
      </p>
      <div className="mt-1 flex items-baseline gap-2">
        <p
          className={
            tone === "accent"
              ? "font-mono text-2xl font-semibold text-[var(--accent-soft-fg)]"
              : "font-mono text-2xl font-semibold text-[var(--foreground)]"
          }
        >
          {value}
        </p>
        {visual}
      </div>
      {hint && (
        <p className="mt-0.5 text-[11px] text-zinc-500 dark:text-zinc-400">
          {hint}
        </p>
      )}
    </div>
  );
}

function StarsRow({ value }: { value: number }) {
  return (
    <span className="inline-flex items-center gap-0.5" aria-hidden="true">
      {[1, 2, 3, 4, 5].map((n) => (
        <StarIcon key={n} filled={n <= value} className="size-3.5" />
      ))}
    </span>
  );
}

function EmptyState({ publicHref }: { publicHref: string }) {
  return (
    <div className="rounded-3xl border border-dashed border-[var(--border-strong)] bg-[var(--surface)] p-10 text-center">
      <div className="mx-auto mb-4 flex size-12 items-center justify-center rounded-2xl bg-[var(--surface-muted)] text-zinc-500 dark:text-zinc-400">
        <InboxIcon className="size-6" />
      </div>
      <h3 className="text-base font-semibold text-[var(--foreground)]">
        No testimonials yet
      </h3>
      <p className="mx-auto mt-1.5 max-w-md text-sm text-zinc-600 dark:text-zinc-400">
        Share the public link with your learners. Submissions will appear
        here, newest first.
      </p>
      <div className="mt-5 flex flex-col-reverse items-stretch justify-center gap-2 sm:flex-row sm:items-center">
        <Link
          href="/"
          className="inline-flex items-center justify-center gap-2 rounded-lg border border-[var(--border)] bg-[var(--surface)] px-3 py-2 text-xs font-medium text-[var(--foreground)] transition hover:bg-[var(--surface-muted)]"
        >
          All spaces
        </Link>
        <Link
          href={publicHref}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center justify-center gap-2 rounded-lg bg-[var(--accent)] px-3 py-2 text-xs font-semibold text-white shadow-[var(--shadow-soft)] transition hover:bg-[var(--accent-hover)]"
        >
          Open public page →
        </Link>
      </div>
    </div>
  );
}

// --- Date helpers ----------------------------------------------------------

const FULL_DATE = new Intl.DateTimeFormat("en-US", {
  year: "numeric",
  month: "short",
  day: "numeric",
  hour: "numeric",
  minute: "2-digit",
  hour12: true,
  timeZone: "UTC",
});

function formatFullDate(d: Date | string): string {
  return `${FULL_DATE.format(new Date(d))} UTC`;
}

function formatRelative(d: Date | string): string {
  const now = Date.now();
  const then = new Date(d).getTime();
  const diffSec = Math.round((now - then) / 1000);
  if (diffSec < 60) return "just now";
  if (diffSec < 3600) return `${Math.round(diffSec / 60)}m ago`;
  if (diffSec < 86400) return `${Math.round(diffSec / 3600)}h ago`;
  if (diffSec < 86400 * 7) return `${Math.round(diffSec / 86400)}d ago`;
  return FULL_DATE.format(new Date(d));
}

// --- Icons (inline SVG, no deps) ------------------------------------------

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

function StarIcon({
  filled,
  className,
}: {
  filled: boolean;
  className?: string;
}) {
  return (
    <svg
      className={className}
      viewBox="0 0 24 24"
      fill={filled ? "currentColor" : "none"}
      stroke="currentColor"
      strokeWidth="1.6"
      strokeLinejoin="round"
      aria-hidden="true"
      style={{ color: filled ? "var(--star)" : "var(--star-muted)" }}
    >
      <path d="M12 2.5l2.95 6.36 6.55.65-4.92 4.69 1.42 6.8L12 17.6l-6 3.4 1.42-6.8L2.5 9.51l6.55-.65L12 2.5z" />
    </svg>
  );
}

function InboxIcon({ className }: { className?: string }) {
  return (
    <svg
      className={className}
      viewBox="0 0 20 20"
      fill="currentColor"
      aria-hidden="true"
    >
      <path
        fillRule="evenodd"
        d="M3.75 4.5A2.25 2.25 0 0 1 6 2.25h8a2.25 2.25 0 0 1 2.25 2.25v4.5a.75.75 0 0 1-1.5 0v-4.5a.75.75 0 0 0-.75-.75H6a.75.75 0 0 0-.75.75v8.5c0 .414.336.75.75.75h1.5a.75.75 0 0 0 .75-.75v-.5a.75.75 0 0 1 1.5 0v.5A2.25 2.25 0 0 1 8.25 17H6a2.25 2.25 0 0 1-2.25-2.25v-8.5Zm12.97 1.97a.75.75 0 0 1 1.06 0l1.94 1.94a1.75 1.75 0 0 1 .512 1.236v3.86a1.75 1.75 0 0 1-.512 1.236l-1.94 1.94a.75.75 0 1 1-1.06-1.06l1.392-1.394H13.5a.75.75 0 0 0 0-1.5h-1.5a.75.75 0 0 1 0-1.5h4.622l-1.392-1.394a.75.75 0 0 1 0-1.06Z"
        clipRule="evenodd"
      />
    </svg>
  );
}
