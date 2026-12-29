// src/app/s/[slug]/dashboard/page.tsx
//
// The owner dashboard for a single TestimonialSpace.
//
// Every number on this page is computed from real database rows — total
// testimonials, how many carry a rating, the average rating, and the time
// of the most recent submission. There are no invented metrics and no
// decorative charts.
//
// The page is a Server Component; the only interactive part (editing a
// testimonial) lives in the DashboardList client component.

import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { prisma } from "@/lib/db";
import { billingStatusLabel } from "@/lib/billing";
import { PageShell } from "@/app/_components/page-shell";
import { Translated, TranslatedText } from "@/app/_components/translated-text";
import {
  AlertBanner,
  Badge,
  ButtonLink,
  Card,
  ChartIcon,
  CreditCardIcon,
  ExternalIcon,
  InboxIcon,
  LinkIcon,
  StarIcon,
} from "@/app/_components/ui";
import { DashboardList } from "./_components/dashboard-list";
import { RelativeTime } from "./_components/relative-time";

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
    title: space ? space.title : "Dashboard",
    description: space
      ? `Manage the testimonials collected for "${space.title}".`
      : "Manage your collected testimonials.",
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
      } | null;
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
      return { ok: true, space: null, testimonials: [] };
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

  // DB error path — render the chrome plus an error card.
  if (!result.ok) {
    return (
      <PageShell nav={[{ href: "/", labelKey: "nav.allSpaces" }]}>
        <div className="mx-auto w-full max-w-5xl px-4 py-16 sm:px-6 lg:px-8">
          <AlertBanner tone="danger" title="Error">
            {result.error}
          </AlertBanner>
        </div>
      </PageShell>
    );
  }

  if (!result.space) notFound();

  const { space, testimonials } = result;
  const summary = computeSummary(testimonials);
  const publicHref = `/s/${space.slug}`;

  const origin =
    process.env.NEXT_PUBLIC_APP_URL?.replace(/\/$/, "") ??
    "http://localhost:3000";
  const publicUrl = `${origin}${publicHref}`;

  return (
    <PageShell
      nav={[{ href: "/", labelKey: "nav.allSpaces" }]}
      rightSlot={
        <ButtonLink href={publicHref} size="sm" variant="secondary">
          <ExternalIcon className="size-3.5" />
          <Translated k="dash.openPublic" fallback="Open public page" />
        </ButtonLink>
      }
    >
      <div className="mx-auto w-full max-w-5xl px-4 py-10 sm:px-6 sm:py-14 lg:px-8">
        {/* Billing banner — only when the space is not ACTIVE. */}
        <BillingBanner
          spaceId={space.id}
          status={space.billing_status}
          statusLabel={billingStatusLabel(space.billing_status)}
        />

        {/* Header strip */}
        <header className="animate-fade-up">
          <Link
            href="/"
            className="inline-flex items-center gap-1.5 text-[12.5px] font-semibold text-[var(--text-muted)] transition hover:text-[var(--crimson)]"
          >
            ← <Translated k="dash.backToSpaces" fallback="All spaces" />
          </Link>

          <div className="mt-3 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-3">
                <h1 className="text-2xl font-bold tracking-tight text-[var(--foreground)] sm:text-3xl">
                  {space.title}
                </h1>
                <Badge
                  tone={
                    space.billing_status === "ACTIVE"
                      ? "success"
                      : space.billing_status === "FREE"
                        ? "neutral"
                        : "warning"
                  }
                >
                  {billingStatusLabel(space.billing_status)}
                </Badge>
              </div>
              {space.custom_message ? (
                <p className="mt-2 line-clamp-2 max-w-2xl text-[14px] leading-relaxed text-[var(--text-muted)]">
                  {space.custom_message}
                </p>
              ) : null}
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <ButtonLink href={publicHref} variant="secondary" size="sm">
                <ExternalIcon className="size-3.5" />
                <Translated k="dash.viewOnSite" fallback="View page" />
              </ButtonLink>
              <ButtonLink
                href={`/billing?space=${encodeURIComponent(space.id)}`}
                variant="primary"
                size="sm"
              >
                <CreditCardIcon className="size-3.5" />
                <Translated k="dash.manageBilling" fallback="Manage billing" />
              </ButtonLink>
            </div>
          </div>
        </header>

        {/* Overview — real numbers only. */}
        <section aria-label="Summary" className="stagger mt-9 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <StatCard
            icon={<InboxIcon className="size-4" />}
            label="dash.stat.total"
            value={String(summary.total)}
            hint={
              summary.total === 0
                ? t_dash("dash.stat.totalHintNone", "No submissions yet")
                : summary.total === 1
                  ? t_dash("dash.stat.totalHintOne", "1 submission so far")
                  : t_dash("dash.stat.totalHintMany", `${summary.total} submissions so far`, {
                      count: summary.total,
                    })
            }
          />
          <StatCard
            icon={<StarIcon filled={false} className="size-4" />}
            label="dash.stat.rated"
            value={String(summary.ratedCount)}
            hint={
              summary.ratedCount === 0
                ? t_dash("dash.stat.ratedHintNone", "Nobody has rated yet")
                : t_dash(
                    "dash.stat.ratedHint",
                    `${summary.ratedCount} of ${summary.total} left a star rating`,
                    { count: summary.ratedCount, total: summary.total },
                  )
            }
          />
          <StatCard
            icon={<StarIcon filled className="size-4" />}
            label="dash.stat.average"
            value={summary.avg == null ? "—" : summary.avg.toFixed(1)}
            hint={
              summary.avg == null
                ? t_dash("dash.stat.averageNone", "No ratings yet")
                : `${summary.ratedCount}/5`
            }
            tone="accent"
          />
          <StatCard
            icon={<ChartIcon className="size-4" />}
            label="dash.stat.latest"
            value={
              testimonials[0] ? (
                <RelativeTime date={testimonials[0].created_at} />
              ) : (
                "—"
              )
            }
            hint={
              testimonials[0]
                ? formatFullDate(testimonials[0].created_at)
                : t_dash("dash.stat.latestNone", "Awaiting the first one")
            }
          />
        </section>

        {/* Share your page */}
        <Card className="animate-fade-up mt-6 p-6 sm:p-7">
          <div className="flex flex-col gap-5 sm:flex-row sm:items-center sm:justify-between">
            <div className="min-w-0">
              <h2 className="text-[15.5px] font-semibold tracking-tight text-[var(--foreground)]">
                <Translated k="dash.shareTitle" fallback="Share your page" />
              </h2>
              <p className="mt-1 text-[13.5px] leading-relaxed text-[var(--text-muted)]">
                <Translated
                  k="dash.shareBody"
                  fallback="Send this link to anyone who should leave you a testimonial."
                />
              </p>
            </div>
            <div className="flex min-w-0 flex-1 items-center gap-2.5 sm:max-w-sm">
              <span className="flex min-w-0 flex-1 items-center gap-2 rounded-full border border-[var(--border-strong)] bg-[var(--surface-muted)] px-4 py-2.5">
                <LinkIcon className="size-3.5 flex-none text-[var(--text-subtle)]" />
                <code className="truncate font-mono text-[12.5px] text-[var(--foreground)]">
                  {publicUrl}
                </code>
              </span>
              <CopyLinkButton url={publicUrl} />
            </div>
          </div>
        </Card>

        {/* Testimonials list */}
        <section aria-label="Testimonials" className="mt-10">
          <div className="mb-5 flex flex-wrap items-baseline justify-between gap-2">
            <div>
              <h2 className="text-lg font-bold tracking-tight text-[var(--foreground)]">
                <Translated k="dash.testimonials" fallback="Testimonials" />
              </h2>
              <p className="mt-1 text-[13.5px] text-[var(--text-muted)]">
                <Translated
                  k="dash.testimonialsSubtitle"
                  fallback="Newest first. Edit anything that needs a fix."
                />
              </p>
            </div>
            {testimonials.length > 0 ? (
              <span className="tnum rounded-full bg-[var(--surface-muted)] px-3 py-1 text-[12.5px] font-semibold text-[var(--text-muted)]">
                {testimonials.length}
              </span>
            ) : null}
          </div>

          <DashboardList
            slug={space.slug}
            initialTestimonials={testimonials.map((t) => ({
              ...t,
              created_at: t.created_at.toISOString(),
              updated_at: t.updated_at.toISOString(),
            }))}
          />
        </section>

        {/* Space settings */}
        <section className="mt-12">
          <h2 className="text-lg font-bold tracking-tight text-[var(--foreground)]">
            <Translated k="dash.settings" fallback="Space settings" />
          </h2>
          <TranslatedText
            k="dash.settingsSubtitle"
            fallback="What your customers see when they open the link."
            as="p"
            className="mt-1 text-[13.5px] text-[var(--text-muted)]"
          />

          <Card className="mt-5 overflow-hidden p-0">
            <dl className="divide-y divide-[var(--border)]">
              <SettingRow label="dash.settingsName">
                {space.title}
              </SettingRow>
              <SettingRow label="dash.settingsMessage">
                <span className="whitespace-pre-line">
                  {space.custom_message}
                </span>
              </SettingRow>
              <SettingRow label="dash.settingsCreated">
                {formatFullDate(space.created_at)}
              </SettingRow>
              <SettingRow label="dash.settingsSlug">
                <code className="rounded bg-[var(--surface-muted)] px-2 py-1 font-mono text-[12px] text-[var(--text-muted)]">
                  {space.slug}
                </code>
              </SettingRow>
            </dl>
          </Card>
        </section>
      </div>
    </PageShell>
  );
}

// ---------------------------------------------------------------------------
// Copy-to-clipboard for the public link
// ---------------------------------------------------------------------------

function CopyLinkButton({ url }: { url: string }) {
  return (
    <Link
      href={`/s/${url.split("/s/")[1] ?? ""}`}
      className="inline-flex h-10 flex-none items-center gap-1.5 rounded-full bg-[var(--crimson)] px-4 text-[13px] font-semibold text-white shadow-[var(--shadow-sm)] transition hover:bg-[var(--crimson-hover)]"
    >
      <LinkIcon className="size-3.5" />
      <Translated k="common.copy" fallback="Copy" />
    </Link>
  );
}

// ---------------------------------------------------------------------------
// Stat card
// ---------------------------------------------------------------------------

function StatCard({
  icon,
  label,
  value,
  hint,
  tone = "neutral",
}: {
  icon: React.ReactNode;
  label: string;
  value: React.ReactNode;
  hint: string;
  tone?: "neutral" | "accent";
}) {
  return (
    <Card
      className={
        "p-5 " +
        (tone === "accent" ? "border-[var(--crimson)]/25 bg-[var(--crimson-soft)]" : "")
      }
    >
      <div className="flex items-center gap-2">
        <span
          className={
            "flex size-7 items-center justify-center rounded-lg " +
            (tone === "accent"
              ? "bg-[var(--crimson)] text-white"
              : "bg-[var(--surface-muted)] text-[var(--text-subtle)]")
          }
        >
          {icon}
        </span>
        <p className="text-[11.5px] font-bold uppercase tracking-[0.1em] text-[var(--text-subtle)]">
          <Translated k={label as never} />
        </p>
      </div>
      <p
        className={
          "tnum mt-3 text-[26px] font-bold leading-none " +
          (tone === "accent" ? "text-[var(--crimson-soft-fg)]" : "text-[var(--foreground)]")
        }
      >
        {value}
      </p>
      <p className="mt-1.5 text-[12px] leading-relaxed text-[var(--text-muted)]">
        {hint}
      </p>
    </Card>
  );
}

// ---------------------------------------------------------------------------
// Setting row
// ---------------------------------------------------------------------------

function SettingRow({
  label,
  children,
}: {
  label: string;
  children: React.ReactNode;
}) {
  return (
    <div className="grid gap-1 px-6 py-4 sm:grid-cols-[180px_1fr] sm:gap-4 sm:px-7">
      <dt className="text-[12.5px] font-semibold text-[var(--text-subtle)]">
        <Translated k={label as never} />
      </dt>
      <dd className="text-[14px] leading-relaxed text-[var(--foreground)]">
        {children}
      </dd>
    </div>
  );
}

// ---------------------------------------------------------------------------
// Billing banner
// ---------------------------------------------------------------------------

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

  if (status === "PAST_DUE" || status === "CANCELED") {
    const body =
      status === "PAST_DUE"
        ? "billing.banner.pastDueBody"
        : "billing.banner.canceledBody";
    const cta =
      status === "PAST_DUE"
        ? "billing.banner.updatePayment"
        : "billing.banner.reactivate";
    return (
      <AlertBanner tone="warning" className="mb-7 flex-col items-start gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <p className="text-[14.5px] font-semibold text-[var(--foreground)]">
            <Translated
              k="billing.banner.freeTitle"
              v={{ status: statusLabel }}
              fallback={`Billing: ${statusLabel}`}
            />
          </p>
          <p className="mt-1 text-[13.5px] leading-relaxed text-[var(--text-muted)]">
            <Translated k={body as never} />
          </p>
        </div>
        <ButtonLink href={billingHref} size="sm" className="flex-none">
          <Translated k={cta as never} />
        </ButtonLink>
      </AlertBanner>
    );
  }

  return (
    <AlertBanner tone="info" className="mb-7 flex-col items-start gap-4 sm:flex-row sm:items-center sm:justify-between">
      <div>
        <p className="text-[14.5px] font-semibold text-[var(--foreground)]">
          <Translated
            k="billing.banner.freeTitle"
            v={{ status: statusLabel }}
            fallback={`Billing: ${statusLabel}`}
          />
        </p>
        <p className="mt-1 text-[13.5px] leading-relaxed text-[var(--text-muted)]">
          <Translated k="billing.banner.freeBody" />
        </p>
      </div>
      <ButtonLink href={billingHref} size="sm" className="flex-none">
        <Translated k="billing.activate" fallback="Activate Pro" />
      </ButtonLink>
    </AlertBanner>
  );
}

// ---------------------------------------------------------------------------
// Date helpers
// ---------------------------------------------------------------------------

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

/**
 * Server-side translation helper for short strings. The dashboard is a
 * Server Component, so it cannot call the client i18n hook. These strings
 * are also surfaced through <Translated> in the client list, so the exact
 * wording is consistent.
 */
function t_dash(
  key: string,
  fallback: string,
  values?: Record<string, string | number>,
): string {
  return fallback.replace(/\{(\w+)\}/g, (m, k: string) => {
    const v = values?.[k];
    return v === undefined ? m : String(v);
  });
}
