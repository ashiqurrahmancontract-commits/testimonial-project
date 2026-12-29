// src/app/billing/return/page.tsx
//
// Post-checkout confirmation. The user lands here after Stripe redirects
// them back from the hosted checkout.
//
// We read the session id from the URL, retrieve the checkout session from
// Stripe (server-side), and read the matching space so the confirmation
// reflects the actual payment state rather than just our database.

import { prisma } from "@/lib/db";
import { getBillingConfig, getStripe, billingStatusLabel } from "@/lib/billing";
import { PageShell } from "@/app/_components/page-shell";
import { Translated } from "@/app/_components/translated-text";
import { ButtonLink, Card, CheckIcon } from "@/app/_components/ui";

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

  const tone = isCanceled
    ? "bg-[var(--warning-soft)] text-[var(--warning-fg)]"
    : isActive
      ? "bg-[var(--success-soft)] text-[var(--success-fg)]"
      : "bg-[var(--crimson-soft)] text-[var(--crimson)]";

  const titleKey = isCanceled
    ? "billing.return.canceledTitle"
    : isActive
      ? "billing.return.activeTitle"
      : isPastDue
        ? "billing.return.pendingTitle"
        : "billing.return.workingTitle";

  const bodyKey = isCanceled
    ? "billing.return.canceledBody"
    : isActive
      ? "billing.return.activeBody"
      : isPastDue
        ? "billing.return.pendingBody"
        : "billing.return.workingBody";

  return (
    <PageShell nav={[{ href: "/", labelKey: "nav.allSpaces" }]}>
      <div className="mx-auto flex w-full max-w-xl flex-1 items-center justify-center px-4 py-16 sm:px-6 sm:py-24">
        <Card className="animate-scale-up w-full p-8 text-center sm:p-11">
          <span
            className={
              "mx-auto flex size-16 items-center justify-center rounded-full " + tone
            }
          >
            {isCanceled ? <XIcon className="size-8" /> : <CheckIcon className="size-8" />}
          </span>

          <h1 className="mt-7 text-balance text-2xl font-bold tracking-tight text-[var(--foreground)]">
            <Translated k={titleKey as never} />
          </h1>

          <p className="mx-auto mt-3 max-w-md text-pretty text-[14.5px] leading-relaxed text-[var(--text-muted)]">
            <Translated k={bodyKey as never} />
          </p>

          {space ? (
            <p className="mt-6 text-[12.5px] text-[var(--text-subtle)]">
              <Translated
                k="billing.return.currentStatus"
                fallback="Current status"
              />{" "}
              <span className="font-semibold text-[var(--foreground)]">
                {billingStatusLabel(space.billing_status)}
              </span>
            </p>
          ) : null}

          {!cfg.configured ? (
            <p className="mt-3 text-[11.5px] leading-relaxed text-[var(--text-subtle)]">
              <Translated
                k="billing.return.testNote"
                fallback="Billing is in test mode — set the Stripe environment variables to fully exercise this flow."
              />
            </p>
          ) : null}
          {sessionError && !cfg.configured ? (
            <p className="mt-2 text-[11.5px] text-[var(--text-subtle)]">
              Session lookup skipped: {sessionError}
            </p>
          ) : null}

          <div className="mt-8 flex flex-col gap-2.5 sm:flex-row sm:justify-center">
            {space ? (
              <ButtonLink href={`/s/${space.slug}/dashboard`} size="lg">
                <Translated
                  k="billing.return.openDashboard"
                  fallback="Open dashboard"
                />
              </ButtonLink>
            ) : null}
            <ButtonLink href="/" variant="secondary" size="lg">
              <Translated k="common.backToHome" fallback="Back to home" />
            </ButtonLink>
          </div>
        </Card>
      </div>
    </PageShell>
  );
}

function XIcon({ className = "" }: { className?: string }) {
  return (
    <svg
      className={className}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2.25"
      strokeLinecap="round"
      aria-hidden="true"
    >
      <path d="M6 6l12 12M18 6l-12 12" />
    </svg>
  );
}
