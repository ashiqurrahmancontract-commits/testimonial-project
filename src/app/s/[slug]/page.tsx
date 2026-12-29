// src/app/s/[slug]/page.tsx
//
// The public testimonial page — what a customer sees when they open the
// share link.
//
// It renders the space's branding (title + the coach's message), the
// submission form, and the testimonials submitted so far. Only real rows
// from the database are shown; when there are none, a proper empty state
// is displayed.
//
// Server Component. `instant = false` opts this dynamic route out of
// cacheComponents prerendering.

import type { Metadata } from "next";
import { notFound } from "next/navigation";
import Link from "next/link";
import { prisma } from "@/lib/db";
import { billingStatusLabel, isSpaceAcceptingSubmissions } from "@/lib/billing";
import { PageShell } from "@/app/_components/page-shell";
import { Translated, TranslatedText } from "@/app/_components/translated-text";
import {
  AlertBanner,
  Badge,
  Card,
  ChartIcon,
  InboxIcon,
  SparkleIcon,
  Stars,
} from "@/app/_components/ui";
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
    return { title: "Space not found" };
  }
  const desc = space.custom_message.slice(0, 160).replace(/\s+/g, " ");
  return {
    title: space.title,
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

  // Real testimonials, newest first.
  const testimonials = await prisma.testimonial.findMany({
    where: { space_id: space.id },
    orderBy: { created_at: "desc" },
    select: {
      id: true,
      author_name: true,
      content: true,
      rating: true,
      created_at: true,
    },
  });

  // A stable, pleasant colour per author so the avatars feel designed
  // rather than random. Derived from the name, not stored.
  const initial = space.title.trim().charAt(0).toUpperCase() || "T";

  return (
    <PageShell
      minimal
      nav={[{ href: dashboardHref, labelKey: "nav.dashboard" }]}
    >
      <div className="mx-auto w-full max-w-3xl px-4 py-10 sm:px-6 sm:py-14 lg:px-8">
        {/* Space branding */}
        <header className="animate-fade-up">
          <div className="flex items-start gap-4 sm:gap-5">
            <span className="flex size-14 flex-none items-center justify-center rounded-2xl bg-[var(--crimson)] text-xl font-bold text-white shadow-[var(--shadow-md)]">
              {initial}
            </span>
            <div className="min-w-0 flex-1">
              <Badge tone="crimson" className="mb-2">
                <SparkleIcon className="size-3" />
                <Translated k="public.badge" fallback="Share your experience" />
              </Badge>
              <h1 className="text-balance text-2xl font-bold leading-tight tracking-tight text-[var(--foreground)] sm:text-3xl lg:text-[2.15rem]">
                {space.title}
              </h1>
            </div>
          </div>

          {space.custom_message ? (
            <div className="mt-6 whitespace-pre-line rounded-[var(--radius-lg)] border border-[var(--border)] bg-[var(--surface)] p-5 text-[15px] leading-relaxed text-[var(--text-muted)] shadow-[var(--shadow-xs)] sm:p-6 sm:text-[16px]">
              {space.custom_message}
            </div>
          ) : null}

          <p className="mt-4 text-[12.5px] font-medium text-[var(--text-subtle)]">
            {t_openedOn(createdDate)}
          </p>
        </header>

        {/* Form or paused notice */}
        <div className="mt-9">
          {accepting ? (
            <>
              <SubmitTestimonialForm
                slug={space.slug}
                spaceTitle={space.title}
                dashboardHref={dashboardHref}
              />
              <p className="mt-5 text-center text-[12px] leading-relaxed text-[var(--text-subtle)]">
                <Translated
                  k="public.consent"
                  fallback="By sending this, you agree that your name and message are shared with the owner of this space."
                />
              </p>
            </>
          ) : (
            <UnavailableNotice
              spaceId={space.id}
              statusLabel={billingStatusLabel(space.billing_status)}
            />
          )}
        </div>

        {/* Existing testimonials */}
        <section className="mt-14">
          <div className="mb-5 flex items-end justify-between gap-4">
            <div>
              <h2 className="text-lg font-bold tracking-tight text-[var(--foreground)]">
                <Translated k="public.guestsTitle" fallback="Testimonials" />
              </h2>
              <p className="mt-1 text-[13.5px] text-[var(--text-muted)]">
                <Translated
                  k="public.guestsSubtitle"
                  fallback="What others have shared."
                />
              </p>
            </div>
            {testimonials.length > 0 ? (
              <span className="tnum flex-none rounded-full bg-[var(--surface-muted)] px-3 py-1 text-[12.5px] font-semibold text-[var(--text-muted)]">
                {testimonials.length}
              </span>
            ) : null}
          </div>

          {testimonials.length === 0 ? (
            <Card className="border-dashed p-9 text-center">
              <div className="mx-auto mb-4 flex size-12 items-center justify-center rounded-2xl bg-[var(--crimson-soft)] text-[var(--crimson)]">
                <InboxIcon className="size-6" />
              </div>
              <h3 className="text-[15.5px] font-semibold text-[var(--foreground)]">
                <Translated
                  k="public.emptyTitle"
                  fallback="No testimonials yet"
                />
              </h3>
              <p className="mx-auto mt-1.5 max-w-sm text-[13.5px] leading-relaxed text-[var(--text-muted)]">
                <Translated
                  k="public.emptyBody"
                  fallback="Be the first to share your experience — your note will appear right here."
                />
              </p>
            </Card>
          ) : (
            <ul className="stagger space-y-4">
              {testimonials.map((t) => (
                <li
                  key={t.id}
                  style={{ "--i": Math.min(t.id.length, 6) } as React.CSSProperties}
                >
                  <TestimonialCard
                    authorName={t.author_name}
                    content={t.content}
                    rating={t.rating}
                    createdAt={t.created_at}
                  />
                </li>
              ))}
            </ul>
          )}
        </section>

        {/* Owner link */}
        <p className="mt-10 text-center text-[12.5px] text-[var(--text-subtle)]">
          <Translated k="public.ownerHint" fallback="Are you the owner?" />{" "}
          <Link
            href={dashboardHref}
            className="inline-flex items-center gap-1 font-semibold text-[var(--crimson)] transition hover:gap-1.5"
          >
            <ChartIcon className="size-3.5" />
            <Translated k="public.openDashboard" fallback="Open the dashboard" />
          </Link>
        </p>
      </div>
    </PageShell>
  );
}

// ---------------------------------------------------------------------------
// Testimonial card
// ---------------------------------------------------------------------------

function TestimonialCard({
  authorName,
  content,
  rating,
  createdAt,
}: {
  authorName: string;
  content: string;
  rating: number | null;
  createdAt: Date;
}) {
  const initial = authorName.trim().charAt(0).toUpperCase() || "?";

  return (
    <Card className="p-6 transition-all duration-300 ease-[var(--ease-out)] hover:-translate-y-0.5 hover:border-[var(--border-strong)] hover:shadow-[var(--shadow-md)]">
      {rating != null ? (
        <Stars
          value={rating}
          size="size-4"
          label={`Rating ${rating} of 5`}
          className="mb-3.5"
        />
      ) : null}

      <p className="whitespace-pre-line text-[15px] leading-relaxed text-[var(--foreground)]">
        {content}
      </p>

      <div className="mt-5 flex items-center gap-3 border-t border-[var(--border)] pt-4">
        <span className="flex size-10 flex-none items-center justify-center rounded-full bg-[var(--crimson-soft)] text-[14px] font-bold text-[var(--crimson-soft-fg)]">
          {initial}
        </span>
        <div className="min-w-0">
          <p className="truncate text-[14.5px] font-semibold text-[var(--foreground)]">
            {authorName}
          </p>
          <p className="text-[12px] text-[var(--text-subtle)]">
            <time dateTime={createdAt.toISOString()}>
              {formatDate(createdAt)}
            </time>
          </p>
        </div>
      </div>
    </Card>
  );
}

// ---------------------------------------------------------------------------
// Unavailable notice — shown when billing blocks new submissions.
// ---------------------------------------------------------------------------

function UnavailableNotice({
  spaceId,
  statusLabel,
}: {
  spaceId: string;
  statusLabel: string;
}) {
  return (
    <AlertBanner tone="warning" className="flex-col items-start gap-4">
      <div className="flex items-start gap-4">
        <span className="flex size-11 flex-none items-center justify-center rounded-xl bg-[color-mix(in_srgb,var(--warning)_14%,transparent)] text-[var(--warning-fg)]">
          <svg
            className="size-5"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.8"
            strokeLinecap="round"
            aria-hidden="true"
          >
            <path d="M8 10V8a4 4 0 1 1 8 0v2" />
            <rect x="5.5" y="10.5" width="13" height="9" rx="2" />
          </svg>
        </span>
        <div>
          <h2 className="text-[16.5px] font-bold text-[var(--foreground)]">
            <Translated k="public.pausedTitle" fallback="Submissions are paused" />
          </h2>
          <p className="mt-1 text-[14px] leading-relaxed text-[var(--text-muted)]">
            <TranslatedText
              k="public.pausedBody"
              v={{ status: statusLabel }}
              fallback={`This space is currently ${statusLabel}. New testimonials are not being accepted right now.`}
              as="span"
            />
          </p>
        </div>
      </div>
      <div className="flex flex-wrap gap-2">
        <Link
          href={`/billing?space=${encodeURIComponent(spaceId)}`}
          className="inline-flex h-10 items-center gap-2 rounded-full bg-[var(--crimson)] px-5 text-[13.5px] font-semibold text-white shadow-[var(--shadow-sm)] transition hover:bg-[var(--crimson-hover)]"
        >
          <Translated k="public.pausedAction" fallback="Open pricing" />
        </Link>
        <Link
          href="/"
          className="inline-flex h-10 items-center gap-2 rounded-full border border-[var(--border-strong)] bg-[var(--surface)] px-5 text-[13.5px] font-semibold text-[var(--foreground)] transition hover:border-[var(--crimson)] hover:text-[var(--crimson)]"
        >
          <Translated k="public.pausedHome" fallback="Back to home" />
        </Link>
      </div>
    </AlertBanner>
  );
}

// ---------------------------------------------------------------------------
// Date helper
// ---------------------------------------------------------------------------

const LONG_DATE = new Intl.DateTimeFormat("en-US", {
  year: "numeric",
  month: "long",
  day: "numeric",
  timeZone: "UTC",
});

function formatDate(d: Date): string {
  return LONG_DATE.format(d);
}

/** "Opened since {date}" — kept local so it can be translated. */
function t_openedOn(date: string) {
  return (
    <Translated
      k="public.openedOn"
      v={{ date }}
      fallback={`Opened since ${date}`}
    />
  );
}
