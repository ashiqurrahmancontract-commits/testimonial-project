// src/app/billing/page.tsx
//
// Step 5 — Public pricing page. Lists the Pro plan, monthly and annual,
// and a clear "Activate Pro" CTA. Also reachable from the dashboard's
// billing banner with ?space=<id>, in which case the page targets that
// space. When billing env vars are absent, the page still renders but
// the CTA is replaced with a "set Stripe test keys" instruction.
//
// Source-of-truth pricing: src/lib/billing.ts (env-driven).

import type { Metadata } from "next";
import Link from "next/link";
import { prisma } from "@/lib/db";
import {
  formatPriceCents,
  getBillingConfig,
} from "@/lib/billing";
import { SiteFooter, SiteHeader } from "@/app/_components/chrome";
import { BillingCheckoutButton } from "./_components/billing-checkout-button";

export const metadata: Metadata = {
  title: "Pricing · Testimonial Spaces",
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

  // If a space_id was passed, fetch the slug for the "back to dashboard" link.
  let space: { id: string; slug: string; title: string; billing_status: "FREE" | "ACTIVE" | "PAST_DUE" | "CANCELED" } | null = null;
  if (params.space) {
    const row = await prisma.testimonialSpace.findUnique({
      where: { id: params.space },
      select: { id: true, slug: true, title: true, billing_status: true },
    });
    if (row) space = row;
  }

  return (
    <div className="flex min-h-screen flex-col bg-[var(--background)] text-[var(--foreground)]">
      <SiteHeader
        variant="default"
        rightSlot={
          space ? (
            <Link
              href={`/s/${space.slug}/dashboard`}
              className="inline-flex items-center gap-1.5 rounded-lg border border-[var(--border)] bg-[var(--surface)] px-3 py-1.5 text-xs font-medium text-[var(--foreground)] transition hover:bg-[var(--surface-muted)]"
            >
              ← Back to dashboard
            </Link>
          ) : undefined
        }
      />

      <main className="mx-auto w-full max-w-4xl flex-1 px-4 pb-16 pt-8 sm:px-6 sm:pt-12">
        <header className="mx-auto max-w-2xl text-center">
          <p className="mb-3 inline-flex items-center gap-1.5 rounded-full border border-[var(--border)] bg-[var(--surface)] px-3 py-1 text-xs font-medium text-zinc-600 shadow-[var(--shadow-soft)] dark:text-zinc-400">
            <span className="inline-block size-1.5 rounded-full bg-emerald-500" />
            Step 5 · Billing
          </p>
          <h1 className="text-3xl font-semibold tracking-tight text-[var(--foreground)] sm:text-4xl">
            Activate your{" "}
            <span className="text-[var(--accent)]">testimonial space</span>.
          </h1>
          <p className="mt-3 text-base leading-relaxed text-zinc-600 sm:text-lg dark:text-zinc-400">
            One Pro plan. Public submissions, dashboard, edit, and analytics.
            Cancel anytime.
          </p>
        </header>

        {!cfg.configured && (
          <div
            role="status"
            className="mx-auto mt-8 flex max-w-2xl items-start gap-3 rounded-2xl border border-[color-mix(in_srgb,var(--warning)_25%,var(--border))] bg-[var(--warning-soft)] p-4 text-sm text-[var(--warning)]"
          >
            <InfoIcon className="mt-0.5 size-5 flex-none" />
            <div>
              <p className="font-medium">Billing is in test mode.</p>
              <p className="mt-0.5 opacity-90">
                Set <code className="rounded bg-[color-mix(in_srgb,var(--warning)_12%,transparent)] px-1 font-mono text-[12px]">STRIPE_SECRET_KEY</code>,{" "}
                <code className="rounded bg-[color-mix(in_srgb,var(--warning)_12%,transparent)] px-1 font-mono text-[12px]">STRIPE_WEBHOOK_SECRET</code>, and{" "}
                <code className="rounded bg-[color-mix(in_srgb,var(--warning)_12%,transparent)] px-1 font-mono text-[12px]">NEXT_PUBLIC_APP_URL</code>{" "}
                to test the full checkout flow with Stripe test cards. The
                UI below still works.
              </p>
            </div>
          </div>
        )}

        <section className="mt-10 grid grid-cols-1 gap-4 sm:grid-cols-2">
          <PriceCard
            name="Monthly"
            price={formatPriceCents(monthly, currency)}
            sublabel="per month"
            highlight={false}
            perks={[
              "Public submission form",
              "Coach dashboard",
              "Edit testimonials",
              "5-star rating analytics",
              "Cancel anytime",
            ]}
            cta={
              space ? (
                <BillingCheckoutButton
                  spaceId={space.id}
                  period="monthly"
                  disabled={space.billing_status === "ACTIVE"}
                  disabledLabel={
                    space.billing_status === "ACTIVE"
                      ? "Already on Pro · monthly"
                      : "Activate to continue"
                  }
                />
              ) : (
                <Link
                  href="/"
                  className="inline-flex w-full items-center justify-center gap-2 rounded-lg border border-[var(--border)] bg-[var(--surface)] px-4 py-2.5 text-sm font-semibold text-[var(--foreground)] transition hover:bg-[var(--surface-muted)]"
                >
                  Pick a space first
                </Link>
              )
            }
          />
          <PriceCard
            name="Annual"
            price={formatPriceCents(annual, currency)}
            sublabel={`per year · ${formatPriceCents(annualPerMonth, currency)}/mo`}
            highlight
            badge="Save 17%"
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
                  disabled={space.billing_status === "ACTIVE"}
                  disabledLabel={
                    space.billing_status === "ACTIVE"
                      ? "Already on Pro · annual"
                      : "Activate to continue"
                  }
                />
              ) : (
                <Link
                  href="/"
                  className="inline-flex w-full items-center justify-center gap-2 rounded-lg border border-[var(--border)] bg-[var(--surface)] px-4 py-2.5 text-sm font-semibold text-[var(--foreground)] transition hover:bg-[var(--surface-muted)]"
                >
                  Pick a space first
                </Link>
              )
            }
          />
        </section>

        <section className="mx-auto mt-12 max-w-2xl">
          <h2 className="text-base font-semibold text-[var(--foreground)]">
            Frequently asked
          </h2>
          <dl className="mt-4 space-y-4 text-sm">
            <Faq
              q="Can visitors submit testimonials on a free space?"
              a="A free space is read-only. Activate Pro to accept new submissions, edit, and see analytics. Existing testimonials stay visible on the dashboard."
            />
            <Faq
              q="What happens if my payment fails?"
              a="The space moves to Past Due. The dashboard stays readable, but new submissions are paused. Update your card from the customer portal to resume."
            />
            <Faq
              q="Is this real money?"
              a="No. The integration uses Stripe test mode by default. Charges created with sk_test_… keys never settle to a real card. To go live, switch to sk_live_… in production."
            />
            <Faq
              q="How do I cancel?"
              a="Open the customer portal from your dashboard, or email us. Cancellations take effect at the end of the current billing period."
            />
          </dl>
        </section>
      </main>

      <SiteFooter />
    </div>
  );
}

function PriceCard({
  name,
  price,
  sublabel,
  highlight,
  badge,
  perks,
  cta,
}: {
  name: string;
  price: string;
  sublabel: string;
  highlight: boolean;
  badge?: string;
  perks: string[];
  cta: React.ReactNode;
}) {
  return (
    <article
      className={
        "relative flex h-full flex-col rounded-2xl border bg-[var(--surface)] p-6 shadow-[var(--shadow-soft)] sm:p-7 " +
        (highlight
          ? "border-[var(--accent)] shadow-[var(--shadow-elevated)]"
          : "border-[var(--border)]")
      }
    >
      {badge && (
        <span className="absolute -top-2.5 right-5 rounded-full bg-[var(--accent)] px-2.5 py-0.5 text-[11px] font-semibold text-white shadow-[var(--shadow-soft)]">
          {badge}
        </span>
      )}
      <h3 className="text-sm font-semibold uppercase tracking-wider text-zinc-500 dark:text-zinc-400">
        {name}
      </h3>
      <p className="mt-2 flex items-baseline gap-1.5">
        <span className="font-mono text-3xl font-semibold text-[var(--foreground)]">
          {price}
        </span>
        <span className="text-xs text-zinc-500 dark:text-zinc-400">
          {sublabel}
        </span>
      </p>
      <ul className="mt-5 space-y-2 text-sm">
        {perks.map((p) => (
          <li key={p} className="flex items-start gap-2">
            <CheckIcon className="mt-0.5 size-4 flex-none text-[var(--success)]" />
            <span className="text-zinc-700 dark:text-zinc-300">{p}</span>
          </li>
        ))}
      </ul>
      <div className="mt-6">{cta}</div>
    </article>
  );
}

function Faq({ q, a }: { q: string; a: string }) {
  return (
    <div className="rounded-xl border border-[var(--border)] bg-[var(--surface)] p-4">
      <dt className="text-sm font-semibold text-[var(--foreground)]">{q}</dt>
      <dd className="mt-1.5 text-sm leading-relaxed text-zinc-600 dark:text-zinc-400">
        {a}
      </dd>
    </div>
  );
}

function CheckIcon({ className }: { className?: string }) {
  return (
    <svg
      className={className}
      viewBox="0 0 24 24"
      fill="none"
      aria-hidden="true"
    >
      <path
        d="M4.5 12.75l5.25 5.25L19.5 6"
        stroke="currentColor"
        strokeWidth="2.25"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

function InfoIcon({ className }: { className?: string }) {
  return (
    <svg
      className={className}
      viewBox="0 0 20 20"
      fill="currentColor"
      aria-hidden="true"
    >
      <path
        fillRule="evenodd"
        d="M18 10a8 8 0 1 1-16 0 8 8 0 0 1 16 0Zm-7-4a1 1 0 1 1-2 0 1 1 0 0 1 2 0Zm-1 9a1 1 0 0 1-1-1v-4a1 1 0 1 1 2 0v4a1 1 0 0 1-1 1Z"
        clipRule="evenodd"
      />
    </svg>
  );
}
