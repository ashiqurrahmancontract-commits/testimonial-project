// src/app/page.tsx
//
// The marketing homepage. It is also the coach's space list, because a
// returning coach needs their spaces one click away and a brand-new
// visitor needs to understand the product within seconds.
//
// The page is a Server Component: it reads the real spaces from the
// database so the "your spaces" section always shows live data. All
// marketing copy is bilingual via <Translated>, which swaps to the
// visitor's chosen language right after hydration.
//
// A DB failure renders an inline banner and an empty list rather than
// taking the whole page down — the landing page should never 500.

import type { Metadata } from "next";
import Link from "next/link";
import { prisma } from "@/lib/db";
import { PageShell } from "./_components/page-shell";
import { CreateSpaceForm } from "./_components/create-space-form";
import { Translated, TranslatedText } from "./_components/translated-text";
import {
  ArrowRightIcon,
  Badge,
  ButtonLink,
  Card,
  CheckIcon,
  ChartIcon,
  ExternalIcon,
  InboxIcon,
  PlusIcon,
  QuoteIcon,
  ShieldIcon,
  SparkleIcon,
  Stars,
  UsersIcon,
} from "./_components/ui";

export const metadata: Metadata = {
  title: "Testimonial Spaces — Collect testimonials with ease",
  description:
    "Create a beautiful, shareable page for your testimonials. Send the link to your learners or customers and collect every kind word in one private dashboard — in English or বাংলা.",
};

// The page reads live data, so it must not be prerendered at build time.
export const instant = false;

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
    <PageShell
      nav={[
        { href: "/#how-it-works", labelKey: "nav.howItWorks" },
        { href: "/#features", labelKey: "nav.features" },
        { href: "/billing", labelKey: "nav.pricing" },
      ]}
      rightSlot={
        <ButtonLink href="/#create" size="sm" variant="secondary">
          <PlusIcon className="size-3.5" />
          <Translated k="nav.createSpace" />
        </ButtonLink>
      }
      className="flex flex-col"
    >
      {!result.ok ? (
        <div className="mx-auto w-full max-w-6xl px-4 pt-6 sm:px-6 lg:px-8">
          <div
            role="alert"
            className="flex items-start gap-3 rounded-[var(--radius-lg)] border border-[color-mix(in_srgb,var(--danger)_30%,var(--border))] bg-[var(--danger-soft)] p-4 text-[13.5px] text-[var(--danger-fg)]"
          >
            <p className="font-semibold">{result.error}</p>
          </div>
        </div>
      ) : null}

      {/* ================================================================
          HERO
          ================================================================ */}
      <section className="relative overflow-hidden border-b border-[var(--border)] paper-wash">
        <div className="mx-auto grid max-w-6xl items-center gap-12 px-4 py-16 sm:px-6 sm:py-20 lg:grid-cols-[1.05fr_1fr] lg:gap-16 lg:px-8 lg:py-24">
          {/* Copy */}
          <div className="animate-fade-up">
            <Badge tone="crimson" className="mb-6">
              <SparkleIcon className="size-3" />
              <Translated k="home.badge" />
            </Badge>

            <h1 className="text-balance text-[2.1rem] font-bold leading-[1.13] tracking-[-0.02em] text-[var(--foreground)] sm:text-[2.9rem] lg:text-[3.4rem] lg:leading-[1.08]">
              <Translated
                k="home.title"
                fallback="Beautiful testimonials start with a space of your own."
              />
            </h1>

            <TranslatedText
              k="home.subtitle"
              fallback="Create a shareable page in seconds, send the link to your learners, and collect the kind of feedback you can actually use — with a private dashboard to read it all."
              as="p"
              className="mt-6 max-w-xl text-pretty text-[16px] leading-relaxed text-[var(--text-muted)] sm:text-[17px]"
            />

            {/* CTAs */}
            <div className="mt-9 flex flex-col gap-3 sm:flex-row sm:items-center">
              <ButtonLink href="#create" size="lg" className="group">
                <Translated k="home.ctaPrimary" fallback="Create Your Space" />
                <ArrowRightIcon className="size-4 transition-transform duration-300 ease-[var(--ease-out)] group-hover:translate-x-0.5" />
              </ButtonLink>
              <ButtonLink href="#how-it-works" size="lg" variant="secondary">
                <Translated k="home.ctaSecondary" fallback="See how it works" />
              </ButtonLink>
            </div>

            {/* Trust chips */}
            <ul className="mt-9 flex flex-wrap items-center gap-x-5 gap-y-2.5">
              {(
                [
                  "home.badgeFree",
                  "home.badgeNoSignup",
                  "home.badgeBilingual",
                ] as const
              ).map((key) => (
                <li
                  key={key}
                  className="flex items-center gap-1.5 text-[13px] font-medium text-[var(--text-muted)]"
                >
                  <span className="flex size-4 items-center justify-center rounded-full bg-[var(--crimson-soft)] text-[var(--crimson)]">
                    <CheckIcon className="size-2.5" />
                  </span>
                  <Translated k={key} />
                </li>
              ))}
            </ul>
          </div>

          {/* Product preview */}
          <div className="animate-fade-up lg:pl-4">
            <ProductPreview />
          </div>
        </div>
      </section>

      {/* ================================================================
          HOW IT WORKS
          ================================================================ */}
      <section id="how-it-works" className="scroll-mt-20 py-20 sm:py-24">
        <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
          <div className="animate-fade-up">
            <div className="mx-auto max-w-2xl text-center">
              <p className="mb-3 text-xs font-bold uppercase tracking-[0.16em] text-[var(--crimson)]">
                <Translated k="nav.howItWorks" fallback="How it works" />
              </p>
              <h2 className="text-balance text-2xl font-bold tracking-tight text-[var(--foreground)] sm:text-3xl lg:text-[2.4rem] lg:leading-[1.18]">
                <Translated
                  k="how.title"
                  fallback="How it works"
                />
              </h2>
              <TranslatedText
                k="how.subtitle"
                fallback="Three steps. No setup, no integrations, no technical knowledge required."
                as="p"
                className="mt-4 text-pretty text-[15.5px] leading-relaxed text-[var(--text-muted)]"
              />
            </div>
          </div>

          <ol className="stagger mt-14 grid gap-5 md:grid-cols-3">
            {(
              [
                { n: 1, title: "how.step1.title", body: "how.step1.body" },
                { n: 2, title: "how.step2.title", body: "how.step2.body" },
                { n: 3, title: "how.step3.title", body: "how.step3.body" },
              ] as const
            ).map((step) => (
              <li
                key={step.n}
                style={{ "--i": step.n } as React.CSSProperties}
                className="group relative rounded-[var(--radius-xl)] border border-[var(--border)] bg-[var(--surface)] p-7 shadow-[var(--shadow-sm)] transition-all duration-300 ease-[var(--ease-out)] hover:-translate-y-1 hover:border-[var(--border-strong)] hover:shadow-[var(--shadow-md)]"
              >
                <div className="flex items-center gap-3">
                  <span className="flex size-11 items-center justify-center rounded-full bg-[var(--crimson)] text-[15px] font-bold text-white shadow-[var(--shadow-sm)]">
                    {step.n}
                  </span>
                  <span className="h-px flex-1 bg-[var(--border)]" aria-hidden="true" />
                </div>
                <h3 className="mt-5 text-[17px] font-semibold tracking-tight text-[var(--foreground)]">
                  <Translated k={step.title} />
                </h3>
                <p className="mt-2 text-[14.5px] leading-relaxed text-[var(--text-muted)]">
                  <Translated k={step.body} />
                </p>
              </li>
            ))}
          </ol>
        </div>
      </section>

      {/* ================================================================
          FEATURES
          ================================================================ */}
      <section
        id="features"
        className="scroll-mt-20 border-y border-[var(--border)] bg-[var(--surface-muted)] py-20 sm:py-24"
      >
        <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
          <div className="mx-auto max-w-2xl text-center">
            <p className="mb-3 text-xs font-bold uppercase tracking-[0.16em] text-[var(--crimson)]">
              <Translated k="nav.features" fallback="Features" />
            </p>
            <h2 className="text-balance text-2xl font-bold tracking-tight text-[var(--foreground)] sm:text-3xl lg:text-[2.4rem] lg:leading-[1.18]">
              <Translated
                k="features.title"
                fallback="Everything you need, nothing you don't"
              />
            </h2>
            <TranslatedText
              k="features.subtitle"
              fallback="Thoughtful tools that make collecting testimonials feel effortless."
              as="p"
              className="mt-4 text-pretty text-[15.5px] leading-relaxed text-[var(--text-muted)]"
            />
          </div>

          <div className="stagger mt-14 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {(
              [
                {
                  icon: <SparkleIcon className="size-5" />,
                  title: "features.card1.title",
                  body: "features.card1.body",
                },
                {
                  icon: <UsersIcon className="size-5" />,
                  title: "features.card2.title",
                  body: "features.card2.body",
                },
                {
                  icon: <ChartIcon className="size-5" />,
                  title: "features.card3.title",
                  body: "features.card3.body",
                },
                {
                  icon: <CheckIcon className="size-5" />,
                  title: "features.card4.title",
                  body: "features.card4.body",
                },
                {
                  icon: <GlobeIconForFeatures />,
                  title: "features.card5.title",
                  body: "features.card5.body",
                },
                {
                  icon: <InboxIcon className="size-5" />,
                  title: "features.card6.title",
                  body: "features.card6.body",
                },
              ] as const
            ).map((feature, i) => (
              <Card
                key={feature.title}
                style={{ "--i": i } as React.CSSProperties}
                className="group p-7 transition-all duration-300 ease-[var(--ease-out)] hover:-translate-y-1 hover:border-[var(--border-strong)] hover:shadow-[var(--shadow-md)]"
              >
                <span className="flex size-11 items-center justify-center rounded-[var(--radius-md)] bg-[var(--crimson-soft)] text-[var(--crimson)] transition-colors duration-300 group-hover:bg-[var(--crimson)] group-hover:text-white">
                  {feature.icon}
                </span>
                <h3 className="mt-5 text-[16.5px] font-semibold tracking-tight text-[var(--foreground)]">
                  <Translated k={feature.title} />
                </h3>
                <p className="mt-2 text-[14.5px] leading-relaxed text-[var(--text-muted)]">
                  <Translated k={feature.body} />
                </p>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* ================================================================
          EXAMPLE TESTIMONIAL
          ================================================================ */}
      <section id="example" className="scroll-mt-20 py-20 sm:py-24">
        <div className="mx-auto max-w-5xl px-4 sm:px-6 lg:px-8">
          <div className="mx-auto max-w-2xl text-center">
            <p className="mb-3 text-xs font-bold uppercase tracking-[0.16em] text-[var(--crimson)]">
              <Translated k="example.title" fallback="What your customers will say" />
            </p>
            <h2 className="text-balance text-2xl font-bold tracking-tight text-[var(--foreground)] sm:text-3xl lg:text-[2.4rem] lg:leading-[1.18]">
              <Translated
                k="example.title"
                fallback="What your customers will say"
              />
            </h2>
            <TranslatedText
              k="example.subtitle"
              fallback="Real replies arrive as short, honest notes. Here is the kind of message your dashboard collects."
              as="p"
              className="mt-4 text-pretty text-[15.5px] leading-relaxed text-[var(--text-muted)]"
            />
          </div>

          {/* The example quote is illustrative marketing copy, not user data. */}
          <figure className="relative mx-auto mt-12 max-w-3xl">
            <div
              aria-hidden="true"
              className="absolute -left-2 -top-6 size-16 text-[var(--crimson)] opacity-10"
            >
              <QuoteIcon className="size-16" />
            </div>
            <Card className="relative p-8 sm:p-12">
              <Stars value={5} size="size-5" label="5 out of 5" />
              <blockquote className="mt-5">
                <p className="text-pretty text-[17px] leading-relaxed text-[var(--foreground)] sm:text-[19px] sm:leading-[1.65]">
                  <Translated
                    k="example.quote"
                    fallback="The weekly feedback sessions completely changed how I run my studio. I finally know what my clients actually want — and they love that there is one simple form to fill in."
                  />
                </p>
              </blockquote>
              <figcaption className="mt-7 flex items-center gap-3 border-t border-[var(--border)] pt-6">
                <span className="flex size-11 flex-none items-center justify-center rounded-full bg-[var(--crimson-soft)] text-[15px] font-bold text-[var(--crimson-soft-fg)]">
                  N
                </span>
                <div>
                  <p className="text-[15px] font-semibold text-[var(--foreground)]">
                    Nusrat Jahan
                  </p>
                  <p className="text-[13px] text-[var(--text-subtle)]">
                    Yoga studio member · ঢাকা
                  </p>
                </div>
              </figcaption>
            </Card>
          </figure>

          <div className="mt-10 flex justify-center">
            <ButtonLink href="#create" variant="secondary" size="lg">
              <Translated k="example.cta" fallback="See your own space" />
              <ArrowRightIcon className="size-4" />
            </ButtonLink>
          </div>
        </div>
      </section>

      {/* ================================================================
          TRUST
          ================================================================ */}
      <section
        id="trust"
        className="scroll-mt-20 border-y border-[var(--border)] bg-[var(--surface-muted)] py-20 sm:py-24"
      >
        <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
          <div className="grid items-center gap-12 lg:grid-cols-2 lg:gap-16">
            <div>
              <p className="mb-3 text-xs font-bold uppercase tracking-[0.16em] text-[var(--crimson)]">
                <ShieldIcon className="mr-1.5 inline size-3.5 -translate-y-px" />
                <Translated k="nav.home" fallback="Home" />
              </p>
              <h2 className="text-balance text-2xl font-bold tracking-tight text-[var(--foreground)] sm:text-3xl lg:text-[2.4rem] lg:leading-[1.18]">
                <Translated
                  k="trust.title"
                  fallback="Built for people who are not developers"
                />
              </h2>
              <TranslatedText
                k="trust.subtitle"
                fallback="No setup calls, no code, no integrations to configure. Just a link and a form."
                as="p"
                className="mt-4 max-w-lg text-pretty text-[15.5px] leading-relaxed text-[var(--text-muted)]"
              />

              <ul className="mt-9 space-y-5">
                {(
                  [
                    {
                      title: "trust.point1.title",
                      body: "trust.point1.body",
                    },
                    {
                      title: "trust.point2.title",
                      body: "trust.point2.body",
                    },
                    {
                      title: "trust.point3.title",
                      body: "trust.point3.body",
                    },
                  ] as const
                ).map((point) => (
                  <li key={point.title} className="flex gap-4">
                    <span className="mt-0.5 flex size-7 flex-none items-center justify-center rounded-full bg-[var(--crimson-soft)] text-[var(--crimson)]">
                      <CheckIcon className="size-3.5" />
                    </span>
                    <div>
                      <p className="text-[15px] font-semibold text-[var(--foreground)]">
                        <Translated k={point.title} />
                      </p>
                      <p className="mt-1 text-[14px] leading-relaxed text-[var(--text-muted)]">
                        <Translated k={point.body} />
                      </p>
                    </div>
                  </li>
                ))}
              </ul>
            </div>

            {/* Visual */}
            <div className="relative">
              <Card className="overflow-hidden p-0">
                <div className="flex items-center gap-2 border-b border-[var(--border)] bg-[var(--surface)] px-5 py-3.5">
                  <span className="size-2.5 rounded-full bg-[var(--border-strong)]" />
                  <span className="size-2.5 rounded-full bg-[var(--border-strong)]" />
                  <span className="size-2.5 rounded-full bg-[var(--border-strong)]" />
                  <span className="ml-2 truncate rounded-full bg-[var(--surface-muted)] px-3 py-1 text-[11.5px] font-medium text-[var(--text-subtle)]">
                    testimonialspaces.app/s/your-space
                  </span>
                </div>
                <div className="space-y-4 p-6 sm:p-8">
                  <MiniRow
                    name="Farhana Akter"
                    text="The classes are beautifully paced and I feel genuinely stronger after every session."
                    rating={5}
                  />
                  <MiniRow
                    name="Rahim Uddin"
                    text="I had tried many studios before. This is the first one I actually look forward to every week."
                    rating={5}
                  />
                  <MiniRow
                    name="Tanvir Hasan"
                    text="Friendly teachers, spotless rooms, and fair prices. What more could you want?"
                    rating={4}
                  />
                </div>
              </Card>
            </div>
          </div>
        </div>
      </section>

      {/* ================================================================
          YOUR SPACES (live data)
          ================================================================ */}
      <section id="create" className="scroll-mt-20 py-20 sm:py-24">
        <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
          <div className="grid gap-10 lg:grid-cols-[1fr_1.15fr] lg:gap-14">
            {/* The form */}
            <div className="lg:order-2">
              <Card className="p-7 sm:p-9">
                {isEmpty ? (
                  <>
                    <div className="mb-6 flex items-center gap-3">
                      <span className="flex size-10 items-center justify-center rounded-full bg-[var(--crimson-soft)] text-[var(--crimson)]">
                        <PlusIcon className="size-5" />
                      </span>
                      <div>
                        <p className="text-[15px] font-semibold text-[var(--foreground)]">
                          <Translated
                            k="create.title"
                            fallback="Create your space"
                          />
                        </p>
                        <p className="text-[12.5px] text-[var(--text-subtle)]">
                          <Translated
                            k="home.badgeNoSignup"
                            fallback="No sign-up required"
                          />
                        </p>
                      </div>
                    </div>
                    <CreateSpaceForm variant="empty" />
                  </>
                ) : (
                  <CreateSpaceForm variant="list" />
                )}
              </Card>
            </div>

            {/* The list */}
            <div className="lg:order-1">
              <div className="mb-7">
                <h2 className="text-2xl font-bold tracking-tight text-[var(--foreground)]">
                  <Translated
                    k="home.yourSpaces"
                    fallback="Your spaces"
                  />
                </h2>
                <p className="mt-2 text-[14.5px] leading-relaxed text-[var(--text-muted)]">
                  <Translated
                    k="home.yourSpacesSubtitle"
                    fallback="Each space has its own public page and private dashboard."
                  />
                </p>
              </div>

              {isEmpty ? (
                <Card className="border-dashed p-8 text-center">
                  <div className="mx-auto mb-4 flex size-12 items-center justify-center rounded-2xl bg-[var(--surface-muted)] text-[var(--text-subtle)]">
                    <InboxIcon className="size-6" />
                  </div>
                  <p className="text-[15px] font-semibold text-[var(--foreground)]">
                    <Translated
                      k="dash.emptyTitle"
                      fallback="No testimonials yet"
                    />
                  </p>
                  <p className="mx-auto mt-1.5 max-w-xs text-[13.5px] leading-relaxed text-[var(--text-muted)]">
                    <Translated
                      k="dash.emptyBody"
                      fallback="Share the public link with your customers. Everything they send will appear here."
                    />
                  </p>
                </Card>
              ) : (
                <>
                  {/* Real counts from the database. */}
                  <div className="mb-6 flex flex-wrap gap-3">
                    <MiniStat
                      label="home.statsSpaces"
                      value={String(spaces.length)}
                    />
                    <MiniStat
                      label="home.statsTestimonials"
                      value={String(totalTestimonials)}
                    />
                  </div>

                  <ul className="space-y-3">
                    {spaces.map((space) => (
                      <li key={space.id}>
                        <SpaceCard space={space} />
                      </li>
                    ))}
                  </ul>
                </>
              )}
            </div>
          </div>
        </div>
      </section>

      {/* ================================================================
          FINAL CTA
          ================================================================ */}
      <section className="pb-20 sm:pb-24">
        <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
          <div className="relative overflow-hidden rounded-[var(--radius-3xl)] bg-[var(--crimson)] px-7 py-14 text-center shadow-[var(--shadow-lg)] sm:px-12 sm:py-16">
            <div
              aria-hidden="true"
              className="pointer-events-none absolute -left-16 -top-16 size-64 rounded-full bg-white/10 blur-3xl"
            />
            <div
              aria-hidden="true"
              className="pointer-events-none absolute -bottom-24 -right-10 size-72 rounded-full bg-black/10 blur-3xl"
            />
            <div className="relative">
              <h2 className="text-balance text-2xl font-bold tracking-tight text-white sm:text-3xl lg:text-[2.5rem] lg:leading-[1.15]">
                <Translated
                  k="finalCta.title"
                  fallback="Ready to collect better testimonials?"
                />
              </h2>
              <TranslatedText
                k="finalCta.subtitle"
                fallback="Create your space now — it takes less than a minute, and you can share it immediately."
                as="p"
                className="mx-auto mt-4 max-w-xl text-pretty text-[15.5px] leading-relaxed text-white/85"
              />
              <div className="mt-9 flex flex-col items-center gap-3">
                <a
                  href="#create"
                  className="inline-flex h-12 items-center justify-center gap-2 rounded-full bg-white px-7 text-[15px] font-bold text-[var(--crimson)] shadow-[var(--shadow-md)] transition-all duration-200 ease-[var(--ease-out)] hover:-translate-y-0.5 hover:shadow-[var(--shadow-lg)]"
                >
                  <Translated
                    k="finalCta.button"
                    fallback="Create Your Space"
                  />
                  <ArrowRightIcon className="size-4" />
                </a>
                <p className="text-[13px] font-medium text-white/70">
                  <Translated
                    k="finalCta.note"
                    fallback="Free to start · No sign-up required"
                  />
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>
    </PageShell>
  );
}

// ---------------------------------------------------------------------------
// Product preview mockup
// ---------------------------------------------------------------------------

function ProductPreview() {
  return (
    <div className="relative">
      {/* Soft halo behind the preview. */}
      <div
        aria-hidden="true"
        className="absolute -inset-6 rounded-[var(--radius-3xl)] bg-[color-mix(in_srgb,var(--crimson)_8%,transparent)] blur-2xl"
      />
      <Card className="relative overflow-hidden p-0 shadow-[var(--shadow-pop)]">
        {/* Browser chrome */}
        <div className="flex items-center gap-2 border-b border-[var(--border)] bg-[var(--surface-muted)] px-4 py-3">
          <span className="size-2.5 rounded-full bg-[var(--border-strong)]" />
          <span className="size-2.5 rounded-full bg-[var(--border-strong)]" />
          <span className="size-2.5 rounded-full bg-[var(--border-strong)]" />
          <span className="ml-2 flex min-w-0 flex-1 items-center gap-1.5 truncate rounded-full bg-[var(--surface)] px-3 py-1 text-[11px] font-medium text-[var(--text-subtle)]">
            <ShieldIcon className="size-3 flex-none" />
            <span className="truncate">testimonialspaces.app/s/yoga-studio</span>
          </span>
        </div>

        {/* Preview body */}
        <div className="p-6 sm:p-8">
          <div className="flex items-start gap-4">
            <span className="flex size-12 flex-none items-center justify-center rounded-2xl bg-[var(--crimson)] text-[17px] font-bold text-white shadow-[var(--shadow-sm)]">
              Y
            </span>
            <div className="min-w-0 flex-1">
              <p className="text-[11px] font-semibold uppercase tracking-[0.12em] text-[var(--crimson)]">
                <Translated
                  k="public.badge"
                  fallback="Share your experience"
                />
              </p>
              <h3 className="mt-1 text-[19px] font-bold tracking-tight text-[var(--foreground)]">
                Yoga Studio · Dhaka
              </h3>
            </div>
          </div>

          <p className="mt-4 text-[14px] leading-relaxed text-[var(--text-muted)]">
            <Translated
              k="example.subtitle"
              fallback="Real replies arrive as short, honest notes. Here is the kind of message your dashboard collects."
            />
          </p>

          {/* Mini form */}
          <div className="mt-6 space-y-3 rounded-[var(--radius-lg)] border border-[var(--border)] bg-[var(--surface-muted)] p-4">
            <div className="h-9 rounded-[var(--radius-md)] border border-[var(--border-strong)] bg-[var(--surface)]" />
            <div className="h-16 rounded-[var(--radius-md)] border border-[var(--border-strong)] bg-[var(--surface)]" />
            <div className="flex items-center justify-between">
              <div className="flex gap-1">
                {[1, 2, 3, 4, 5].map((n) => (
                  <StarGlyph key={n} n={n} />
                ))}
              </div>
              <span className="h-9 w-28 rounded-full bg-[var(--crimson)]" />
            </div>
          </div>

          {/* Mini testimonial */}
          <div className="mt-5 rounded-[var(--radius-lg)] border border-[var(--border)] bg-[var(--surface)] p-4">
            <Stars value={5} size="size-3.5" />
            <p className="mt-2 text-[13px] leading-relaxed text-[var(--text-muted)]">
              “The teachers remember your name and fix your posture properly. I
              joined for fitness, I stay because it genuinely feels like a
              community.”
            </p>
            <div className="mt-3 flex items-center gap-2">
              <span className="flex size-7 items-center justify-center rounded-full bg-[var(--crimson-soft)] text-[11px] font-bold text-[var(--crimson-soft-fg)]">
                F
              </span>
              <span className="text-[12.5px] font-semibold text-[var(--foreground)]">
                Farhana Akter
              </span>
            </div>
          </div>
        </div>
      </Card>

      <p className="mt-4 text-center text-[12.5px] font-medium text-[var(--text-subtle)]">
        <Translated
          k="home.previewCaption"
          fallback="A clean, branded page your customers are happy to fill in."
        />
      </p>
    </div>
  );
}

function StarGlyph({ n }: { n: number }) {
  return (
    <svg
      className="size-4"
      viewBox="0 0 24 24"
      fill={n <= 4 ? "var(--star)" : "none"}
      stroke="var(--star)"
      strokeWidth="1.6"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d="M12 2.5l2.95 6.36 6.55.65-4.92 4.69 1.42 6.8L12 17.6l-6 3.4 1.42-6.8L2.5 9.51l6.55-.65L12 2.5z" />
    </svg>
  );
}

// ---------------------------------------------------------------------------
// Small helpers
// ---------------------------------------------------------------------------

function MiniStat({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex items-center gap-2.5 rounded-full border border-[var(--border)] bg-[var(--surface)] px-4 py-2 shadow-[var(--shadow-xs)]">
      <span className="tnum text-[17px] font-bold text-[var(--crimson)]">
        {value}
      </span>
      <span className="text-[12.5px] font-medium text-[var(--text-muted)]">
        <Translated k={label as never} />
      </span>
    </div>
  );
}

function MiniRow({
  name,
  text,
  rating,
}: {
  name: string;
  text: string;
  rating: number;
}) {
  return (
    <div className="flex gap-3.5">
      <span className="flex size-10 flex-none items-center justify-center rounded-full bg-[var(--crimson-soft)] text-[13px] font-bold text-[var(--crimson-soft-fg)]">
        {name.charAt(0)}
      </span>
      <div className="min-w-0 flex-1">
        <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1">
          <span className="text-[14px] font-semibold text-[var(--foreground)]">
            {name}
          </span>
          <Stars value={rating} size="size-3" />
        </div>
        <p className="mt-1 text-[13px] leading-relaxed text-[var(--text-muted)]">
          {text}
        </p>
      </div>
    </div>
  );
}

function SpaceCard({ space }: { space: SpaceWithCount }) {
  const count = space._count.testimonials;
  const publicHref = `/s/${space.slug}`;
  const dashboardHref = `/s/${space.slug}/dashboard`;

  return (
    <Card className="group p-5 transition-all duration-300 ease-[var(--ease-out)] hover:-translate-y-0.5 hover:border-[var(--border-strong)] hover:shadow-[var(--shadow-md)]">
      <div className="flex items-start justify-between gap-3">
        <h3 className="line-clamp-2 text-[16px] font-semibold leading-snug text-[var(--foreground)]">
          {space.title}
        </h3>
        <Badge tone="neutral" className="flex-none">
          {count === 1
            ? "1 testimonial"
            : `${count} testimonials`}
        </Badge>
      </div>

      {space.custom_message ? (
        <p className="mt-2 line-clamp-2 text-[13.5px] leading-relaxed text-[var(--text-muted)]">
          {space.custom_message}
        </p>
      ) : null}

      <div className="mt-4 flex flex-wrap items-center gap-x-4 gap-y-1.5 border-t border-[var(--border)] pt-3 text-[12px] text-[var(--text-subtle)]">
        <span className="font-medium">
          <Translated k="nav.publicPage" fallback="Public page" />
        </span>
        <code className="truncate rounded bg-[var(--surface-muted)] px-1.5 py-0.5 font-mono text-[11.5px] text-[var(--text-muted)]">
          {publicHref}
        </code>
        <span className="ml-auto font-medium">
          <Translated k="dash.settingsCreated" fallback="Created" />{" "}
          {formatDateUTC(space.created_at)}
        </span>
      </div>

      <div className="mt-4 flex flex-wrap gap-2">
        <Link
          href={publicHref}
          className="inline-flex h-9 flex-1 items-center justify-center gap-1.5 rounded-full border border-[var(--border-strong)] bg-[var(--surface)] px-4 text-[13px] font-semibold text-[var(--foreground)] transition hover:border-[var(--crimson)] hover:text-[var(--crimson)]"
        >
          <ExternalIcon className="size-3.5" />
          <Translated k="dash.openPublic" fallback="Open public page" />
        </Link>
        <Link
          href={dashboardHref}
          className="inline-flex h-9 flex-1 items-center justify-center gap-1.5 rounded-full bg-[var(--crimson)] px-4 text-[13px] font-semibold text-white shadow-[var(--shadow-sm)] transition hover:bg-[var(--crimson-hover)]"
        >
          <ChartIcon className="size-3.5" />
          <Translated k="nav.dashboard" fallback="Dashboard" />
        </Link>
      </div>
    </Card>
  );
}

/** Globe glyph for the bilingual feature card. */
function GlobeIconForFeatures() {
  return (
    <svg
      className="size-5"
      viewBox="0 0 20 20"
      fill="currentColor"
      aria-hidden="true"
    >
      <path
        fillRule="evenodd"
        d="M10 18a8 8 0 1 0 0-16 8 8 0 0 0 0 16Zm0-1.5a6.5 6.5 0 1 1 0-13 6.5 6.5 0 0 1 0 13Zm0-1c-1.9 0-3.9-2.1-3.9-5s2-5 3.9-5 3.9 2.1 3.9 5-2 5-3.9 5Zm0-1c-.9 0-1.9-1.3-1.9-4s1-4 1.9-4 1.9 1.3 1.9 4-1 4-1.9 4Z"
        clipRule="evenodd"
      />
    </svg>
  );
}
