// src/app/billing/return/page.tsx
//
// Step 5 — Post-checkout confirmation. The user lands here after Stripe
// redirects them back from the hosted checkout. We:
//   1. Read the session id from the URL.
//   2. Retrieve the checkout session from Stripe (server-side).
//   3. Read the matching space and confirm its current billing_status
//      (the webhook is the source of truth; this is the user-facing
//      confirmation that the flow worked end-to-end).
//
// If the webhook has not yet fired, the status will still be "FREE" or
// "ACTIVE" depending on which event arrived first. We show a clear,
// accurate message either way.

import Link from "next/link";
import { prisma } from "@/lib/db";
import { getBillingConfig, getStripe, billingStatusLabel } from "@/lib/billing";
import { SiteFooter, SiteHeader } from "@/app/_components/chrome";

export const instant = false;

type SearchParams = {
  space_id?: string;
  session_id?: string;
  status?: string;
};

export default async function BillingReturnPage(props: {
  searchParams: Promise<SearchParams>;
}) {
  const params = await props.searchParams;
  const cfg = getBillingConfig();
  const stripe = getStripe();

  const space = params.space_id
    ? await prisma.testimonialSpace.findUnique({
        where: { id: params.space_id },
        select: { id: true, slug: true, title: true, billing_status: true },
      })
    : null;

  // Try to fetch the session so the confirmation reflects the actual
  // payment state, not just our DB. If unconfigured we skip the lookup.
  let sessionState: "complete" | "expired" | "open" | null = null;
  let sessionError: string | null = null;
  if (stripe && params.session_id && params.session_id !== "{CHECKOUT_SESSION_ID}") {
    try {
      const s = await stripe.checkout.sessions.retrieve(params.session_id);
      sessionState = s.status as "complete" | "expired" | "open";
    } catch (err) {
      sessionError = err instanceof Error ? err.message : "unknown";
    }
  } else if (params.status === "canceled") {
    sessionState = "expired";
  }

  const isCanceled = sessionState === "expired" || params.status === "canceled";
  const isActive = space?.billing_status === "ACTIVE";
  const isPastDue = space?.billing_status === "PAST_DUE";

  return (
    <div className="flex min-h-screen flex-col bg-[var(--background)] text-[var(--foreground)]">
      <SiteHeader variant="default" />
      <main className="mx-auto flex w-full max-w-2xl flex-1 items-center justify-center px-4 py-12 sm:px-6">
        <div className="w-full rounded-3xl border border-[var(--border)] bg-[var(--surface)] p-8 shadow-[var(--shadow-soft)] sm:p-10">
          <div
            className={
              "mx-auto mb-5 flex size-14 items-center justify-center rounded-2xl " +
              (isCanceled
                ? "bg-[var(--warning-soft)] text-[var(--warning)]"
                : isActive
                  ? "bg-[var(--success-soft)] text-[var(--success)]"
                  : "bg-[var(--accent-soft)] text-[var(--accent)]")
            }
          >
            {isCanceled ? <XIcon className="size-7" /> : <CheckIcon className="size-7" />}
          </div>
          <h1 className="text-center text-2xl font-semibold tracking-tight text-[var(--foreground)]">
            {isCanceled
              ? "Checkout canceled"
              : isActive
                ? "You’re on Pro"
                : isPastDue
                  ? "Almost there"
                  : "We’re confirming your subscription"}
          </h1>
          <p className="mx-auto mt-3 max-w-md text-center text-sm leading-relaxed text-zinc-600 dark:text-zinc-400">
            {isCanceled
              ? "No charge was made. You can come back and try again any time."
              : isActive
                ? `Your testimonial space ${space ? `“${space.title}” ` : ""}is now active. Public submissions and dashboard editing are enabled.`
                : isPastDue
                  ? "We received the checkout but the first payment hasn’t cleared yet. Refresh in a moment."
                  : "Stripe is finishing the subscription. The dashboard will refresh automatically within a few seconds."}
          </p>

          {space && (
            <p className="mt-5 text-center text-xs text-zinc-500 dark:text-zinc-400">
              Current status:{" "}
              <span className="font-mono font-semibold text-[var(--foreground)]">
                {billingStatusLabel(space.billing_status)}
              </span>
            </p>
          )}

          {!cfg.configured && (
            <p className="mt-3 text-center text-[11px] text-zinc-500 dark:text-zinc-400">
              (Billing is in test mode — set Stripe env vars to fully exercise this flow.)
            </p>
          )}
          {sessionError && !cfg.configured && (
            <p className="mt-2 text-center text-[11px] text-zinc-500">
              Session lookup skipped: {sessionError}
            </p>
          )}

          <div className="mt-7 flex flex-col items-center gap-2">
            {space && (
              <Link
                href={`/s/${space.slug}/dashboard`}
                className="inline-flex w-full items-center justify-center gap-2 rounded-lg bg-[var(--accent)] px-4 py-2.5 text-sm font-semibold text-white shadow-[var(--shadow-soft)] transition hover:bg-[var(--accent-hover)] sm:w-auto"
              >
                Open dashboard
              </Link>
            )}
            <Link
              href="/"
              className="inline-flex w-full items-center justify-center gap-2 rounded-lg border border-[var(--border)] bg-[var(--surface)] px-4 py-2.5 text-sm font-medium text-[var(--foreground)] transition hover:bg-[var(--surface-muted)] sm:w-auto"
            >
              Back to home
            </Link>
          </div>
        </div>
      </main>
      <SiteFooter />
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
function XIcon({ className }: { className?: string }) {
  return (
    <svg
      className={className}
      viewBox="0 0 24 24"
      fill="none"
      aria-hidden="true"
    >
      <path
        d="M6 6l12 12M18 6l-12 12"
        stroke="currentColor"
        strokeWidth="2.25"
        strokeLinecap="round"
      />
    </svg>
  );
}
