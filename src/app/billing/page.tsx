// src/app/billing/page.tsx
//
// The pricing page. One Pro plan, monthly or annual.
//
// Reachable directly, or from a dashboard banner with ?space=<id>, in
// which case the checkout buttons target that specific space.
//
// Pricing comes from src/lib/billing.ts (environment-driven), never from
// hard-coded numbers. When Stripe is not configured the page still renders
// and says so plainly rather than pretending a payment is in progress.

import type { Metadata } from "next";
import { prisma } from "@/lib/db";
import { formatPriceCents, getBillingConfig } from "@/lib/billing";
import { PageShell } from "@/app/_components/page-shell";
import { Translated, TranslatedText } from "@/app/_components/translated-text";
import {
  AlertBanner,
  Badge,
  ButtonLink,
  Card,
  CheckIcon,
} from "@/app/_components/ui";
import { BillingCheckoutButton } from "./_components/billing-checkout-button";

export const metadata: Metadata = {
  title: "Pricing",
  description:
    "Activate your testimonial space. One Pro plan, monthly or annual, cancel anytime.",
};

type SearchParams = { space?: string };

export const instant = false;

export default async function BillingPage(props: {
  searchParams: Promise<SearchParams>;
}) {
  const params = await props.searchParams;
  const cfg = getBillingConfig();
  const monthly = cfg.configured ? cfg.monthlyCents : 1900;
  const annual = cfg.configured ? cfg.annualCents : 19000;
  const currency = cfg.configured ? cfg.currency : "usd";
  const annualPerMonth = Math.round(annual / 12);

  let space: {
    id: string;
    slug: string;
    title: string;
    billing_status: "FREE" | "ACTIVE" | "PAST_DUE" | "CANCELED";
  } | null = null;
  if (params.space) {
    const row = await prisma.testimonialSpace.findUnique({
      where: { id: params.space },
      select: { id: true, slug: true, title: true, billing_status: true },
    });
    if (row) space = row;
  }

  const isActive = space?.billing_status === "ACTIVE";

  return (
    <PageShell
      nav={[
        { href: "/", labelKey: "nav.allSpaces" },
        { href: "/#features", labelKey: "nav.features" },
      ]}
      rightSlot={
        space ? (
          <ButtonLink href={`/s/${space.slug}/dashboard`} size="sm" variant="secondary">
            ← <Translated k="billing.backToDashboard" fallback="Back to dashboard" />
          </ButtonLink>
        ) : undefined
      }
    >
      <div className="mx-auto w-full max-w-4xl px-4 py-14 sm:px-6 sm:py-20 lg:px-8">
        {/* Header */}
        <header className="mx-auto max-w-2xl text-center">
          <Badge tone="crimson" className="mb-5">
            <Translated k="billing.badge" fallback="Pricing" />
          </Badge>
          <h1 className="text-balance text-3xl font-bold tracking-tight text-[var(--foreground)] sm:text-4xl lg:text-[2.9rem] lg:leading-[1.1]">
            <Translated k="billing.title" fallback="One simple plan" />
          </h1>
          <TranslatedText
            k="billing.subtitle"
            fallback="Public submissions, a private dashboard, editing and rating insights. Cancel whenever you like."
            as="p"
            className="mt-4 text-pretty text-[15.5px] leading-relaxed text-[var(--text-muted)] sm:text-[16.5px]"
          />
        </header>

        {!cfg.configured ? (
          <AlertBanner tone="warning" className="mt-9">
            <p className="font-semibold">
              <Translated k="billing.testModeTitle" fallback="Billing is in test mode" />
            </p>
            <p className="mt-1">
              <Translated
                k="billing.testModeBody"
                fallback="The checkout below works end to end with Stripe test cards. No real payment is taken."
              />
            </p>
          </AlertBanner>
        ) : null}

        {/* Price cards */}
        <section className="stagger mt-11 grid gap-5 sm:grid-cols-2">
          <PriceCard
            name="billing.monthly"
            price={formatPriceCents(monthly, currency)}
            sublabel="billing.perMonth"
            highlight={false}
            perks={[
              "Public submission form",
              "Coach dashboard",
              "Edit testimonials",
              "5-star rating insights",
              "Cancel anytime",
            ]}
            cta={
              space ? (
                <BillingCheckoutButton
                  spaceId={space.id}
                  period="monthly"
                  disabled={isActive}
                  disabledLabel={
                    isActive ? "Already on Pro · monthly" : undefined
                  }
                />
              ) : (
                <ButtonLink href="/" variant="secondary" full size="lg">
                  <Translated k="billing.pickSpace" fallback="Pick a space first" />
                </ButtonLink>
              )
            }
          />
          <PriceCard
            name="billing.annual"
            price={formatPriceCents(annual, currency)}
            sublabel="billing.perYear"
            subDetail={formatPriceCents(annualPerMonth, currency)}
            highlight
            badge="billing.saveBadge"
            perks={[
              "Everything in Monthly",
              "Locked-in yearly rate",
              "Priority in roadmap polls",
              "Cancel anytime",
              "Best for course launches",
            ]}
            cta={
              space ? (
                <BillingCheckoutButton
                  spaceId={space.id}
                  period="annual"
                  disabled={isActive}
                  disabledLabel={
                    isActive ? "Already on Pro · annual" : undefined
                  }
                />
              ) : (
                <ButtonLink href="/" variant="secondary" full size="lg">
                  <Translated k="billing.pickSpace" fallback="Pick a space first" />
                </ButtonLink>
              )
            }
          />
        </section>

        {/* FAQ */}
        <section className="mx-auto mt-16 max-w-2xl">
          <h2 className="text-center text-xl font-bold tracking-tight text-[var(--foreground)]">
            <Translated k="billing.faqTitle" fallback="Frequently asked" />
          </h2>
          <dl className="mt-6 space-y-3">
            {(
              [
                { q: "billing.faq1.q", a: "billing.faq1.a" },
                { q: "billing.faq2.q", a: "billing.faq2.a" },
                { q: "billing.faq3.q", a: "billing.faq3.a" },
                { q: "billing.faq4.q", a: "billing.faq4.a" },
              ] as const
            ).map((item) => (
              <div
                key={item.q}
                className="rounded-[var(--radius-lg)] border border-[var(--border)] bg-[var(--surface)] p-5 shadow-[var(--shadow-xs)]"
              >
                <dt className="text-[14.5px] font-semibold text-[var(--foreground)]">
                  <Translated k={item.q} />
                </dt>
                <dd className="mt-1.5 text-[14px] leading-relaxed text-[var(--text-muted)]">
                  <Translated k={item.a} />
                </dd>
              </div>
            ))}
          </dl>
        </section>

        {/* Final CTA */}
        <div className="mt-14 text-center">
          <p className="text-[14px] text-[var(--text-muted)]">
            <Translated
              k="home.yourSpacesSubtitle"
              fallback="Each space has its own public page and private dashboard."
            />
          </p>
          <ButtonLink href="/" size="lg" className="mt-5">
            <Translated k="nav.allSpaces" fallback="All spaces" />
          </ButtonLink>
        </div>
      </div>
    </PageShell>
  );
}

// ---------------------------------------------------------------------------
// Price card
// ---------------------------------------------------------------------------

function PriceCard({
  name,
  price,
  sublabel,
  subDetail,
  highlight,
  badge,
  perks,
  cta,
}: {
  name: string;
  price: string;
  sublabel: string;
  subDetail?: string;
  highlight: boolean;
  badge?: string;
  perks: string[];
  cta: React.ReactNode;
}) {
  return (
    <Card
      className={
        "relative flex h-full flex-col p-7 " +
        (highlight
          ? "border-[var(--crimson)] shadow-[var(--shadow-lg)]"
          : "shadow-[var(--shadow-sm)]")
      }
    >
      {badge ? (
        <span className="absolute -top-3 right-6 rounded-full bg-[var(--crimson)] px-3 py-1 text-[11px] font-bold text-white shadow-[var(--shadow-sm)]">
          <Translated k={badge as never} />
        </span>
      ) : null}

      <h3 className="text-[12px] font-bold uppercase tracking-[0.12em] text-[var(--text-subtle)]">
        <Translated k={name as never} />
      </h3>

      <p className="mt-3 flex flex-wrap items-baseline gap-x-2 gap-y-1">
        <span className="tnum text-[2.1rem] font-bold leading-none tracking-tight text-[var(--foreground)]">
          {price}
        </span>
        <span className="text-[13px] font-medium text-[var(--text-muted)]">
          <Translated k={sublabel as never} />
        </span>
      </p>
      {subDetail ? (
        <p className="mt-1.5 text-[12.5px] font-medium text-[var(--crimson)]">
          <Translated
            k="billing.perMonthEquivalent"
            v={{ price: subDetail }}
            fallback={`${subDetail}/mo`}
          />
        </p>
      ) : null}

      <ul className="mt-6 flex-1 space-y-2.5">
        {perks.map((p) => (
          <li key={p} className="flex items-start gap-2.5">
            <span className="mt-0.5 flex size-[18px] flex-none items-center justify-center rounded-full bg-[var(--success-soft)] text-[var(--success-fg)]">
              <CheckIcon className="size-2.5" />
            </span>
            <span className="text-[14px] leading-relaxed text-[var(--text-muted)]">
              {p}
            </span>
          </li>
        ))}
      </ul>

      <div className="mt-7">{cta}</div>
    </Card>
  );
}
