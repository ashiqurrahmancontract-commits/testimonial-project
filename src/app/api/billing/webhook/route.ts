// src/app/api/billing/webhook/route.ts
//
// Step 5 — Stripe webhook handler. This is the ONLY place in the codebase
// that mutates billing_status. We verify the signature with
// STRIPE_WEBHOOK_SECRET before touching anything; an invalid signature
// returns 400 and the event is ignored. Stripe will then retry the
// delivery.
//
// We handle the minimum set of events that change the lifecycle of a
// subscription:
//   - checkout.session.completed           (record initial state)
//   - customer.subscription.created        (record subscription id)
//   - customer.subscription.updated        (status + period_end)
//   - customer.subscription.deleted        (canceled)
//   - invoice.payment_failed               (mark past_due)
//   - invoice.payment_succeeded            (mark active again)
//
// All other events are acknowledged with 200 so Stripe stops retrying.

import { NextResponse } from "next/server";
import type Stripe from "stripe";
import { prisma } from "@/lib/db";
import { getBillingConfig, getStripe } from "@/lib/billing";

// Webhooks must be raw-body consumers. We disable Next's body parser by
// using the underlying Request body string + the Stripe SDK's
// constructEvent, which expects the raw bytes.
export const instant = false;

type SpaceUpdater = Parameters<
  typeof prisma.testimonialSpace.update
>[0];

function periodEndFromSubscription(sub: Stripe.Subscription): Date | null {
  // Stripe v23 exposes current_period_end on the SubscriptionItem
  // rather than the Subscription itself for newer accounts.
  const item = sub.items.data[0];
  const ts = item ? item.current_period_end : null;
  return typeof ts === "number" ? new Date(ts * 1000) : null;
}

function statusFromSubscription(sub: Stripe.Subscription) {
  switch (sub.status) {
    case "active":
    case "trialing":
      return "ACTIVE" as const;
    case "past_due":
    case "unpaid":
    case "incomplete":
      return "PAST_DUE" as const;
    case "canceled":
    case "incomplete_expired":
    case "paused":
      return "CANCELED" as const;
    default:
      return null;
  }
}

/**
 * Pulls a subscription id from any Stripe object that references one.
 * The shape differs per API object: Subscription has `id` directly;
 * Invoice has `parent.subscription_details.subscription`; Checkout.Session
 * has `subscription`. We accept any of them and return a string or null.
 */
function extractSubscriptionId(input: unknown): string | null {
  if (!input || typeof input !== "object") return null;
  const v = input as Record<string, unknown>;
  if (typeof v.id === "string" && "status" in v) return v.id; // Subscription
  if (typeof v.subscription === "string") return v.subscription;
  if (v.subscription && typeof v.subscription === "object") {
    const inner = v.subscription as Record<string, unknown>;
    if (typeof inner.id === "string") return inner.id;
  }
  const parent = v.parent as Record<string, unknown> | null | undefined;
  if (parent && typeof parent === "object") {
    const sd = parent.subscription_details as
      | Record<string, unknown>
      | null
      | undefined;
    if (sd && typeof sd === "object") {
      const s = sd.subscription;
      if (typeof s === "string") return s;
      if (s && typeof s === "object") {
        const inner = s as Record<string, unknown>;
        if (typeof inner.id === "string") return inner.id;
      }
    }
  }
  return null;
}

async function findSpaceForSubscription(
  sub: Stripe.Subscription,
): Promise<{ id: string; space: { id: string; stripe_customer_id: string | null; stripe_subscription_id: string | null } } | null> {
  // Preferred: read the space_id from the subscription metadata (we set
  // it in /api/billing/checkout). Fall back to looking up by customer.
  const spaceIdFromMeta = sub.metadata?.space_id;
  if (spaceIdFromMeta) {
    const space = await prisma.testimonialSpace.findUnique({
      where: { id: spaceIdFromMeta },
    });
    if (space) return { id: spaceIdFromMeta, space };
  }
  const customerId =
    typeof sub.customer === "string" ? sub.customer : sub.customer?.id;
  if (customerId) {
    const space = await prisma.testimonialSpace.findFirst({
      where: { stripe_customer_id: customerId },
    });
    if (space) return { id: space.id, space };
  }
  return null;
}

async function applySubscriptionUpdate(
  sub: Stripe.Subscription,
  fallbackStatus?: "ACTIVE" | "PAST_DUE" | "CANCELED",
) {
  const found = await findSpaceForSubscription(sub);
  if (!found) return;
  const customerId =
    typeof sub.customer === "string" ? sub.customer : sub.customer?.id ?? null;
  const subId = sub.id;
  const periodEnd = periodEndFromSubscription(sub);
  const status = statusFromSubscription(sub) ?? fallbackStatus;
  if (!status) return; // nothing to write

  const data: SpaceUpdater["data"] = {
    billing_status: status,
    stripe_customer_id: customerId ?? undefined,
    stripe_subscription_id: subId,
    billing_period_end: periodEnd,
  };
  await prisma.testimonialSpace.update({
    where: { id: found.id },
    data,
  });
}

export async function POST(req: Request) {
  const cfg = getBillingConfig();
  if (!cfg.configured) {
    return NextResponse.json(
      { error: "Billing is not configured." },
      { status: 503 },
    );
  }
  const stripe = getStripe();
  if (!stripe) {
    return NextResponse.json(
      { error: "Stripe client unavailable." },
      { status: 503 },
    );
  }

  // Read the raw body — Stripe's signature check needs the exact bytes
  // the server received, not a JSON.parse round-trip.
  const sig = req.headers.get("stripe-signature");
  if (!sig) {
    return NextResponse.json(
      { error: "Missing Stripe-Signature header." },
      { status: 400 },
    );
  }
  const raw = await req.text();
  let event: Stripe.Event;
  try {
    event = stripe.webhooks.constructEvent(raw, sig, cfg.webhookSecret);
  } catch (err) {
    const msg = err instanceof Error ? err.message : "unknown";
    return NextResponse.json(
      { error: `Invalid signature: ${msg}` },
      { status: 400 },
    );
  }

  try {
    switch (event.type) {
      case "checkout.session.completed": {
        const session = event.data.object as Stripe.Checkout.Session;
        // The subscription is created in the same operation. The follow-up
        // customer.subscription.created event will write the real state,
        // but we eagerly cache the subscription id here so the success
        // page can confirm even if the webhook is delayed.
        const subId =
          typeof session.subscription === "string"
            ? session.subscription
            : session.subscription?.id ?? null;
        const spaceId =
          (session.metadata?.space_id as string | undefined) ?? null;
        if (spaceId && subId) {
          await prisma.testimonialSpace.updateMany({
            where: { id: spaceId },
            data: {
              stripe_subscription_id: subId,
              billing_status: "ACTIVE",
            },
          });
        }
        break;
      }
      case "customer.subscription.created":
      case "customer.subscription.updated": {
        await applySubscriptionUpdate(event.data.object as Stripe.Subscription);
        break;
      }
      case "customer.subscription.deleted": {
        await applySubscriptionUpdate(
          event.data.object as Stripe.Subscription,
          "CANCELED",
        );
        break;
      }
      case "invoice.payment_failed": {
        const inv = event.data.object as Stripe.Invoice;
        const subId = extractSubscriptionId(inv);
        if (!subId) break;
        const sub = await stripe.subscriptions.retrieve(subId);
        await applySubscriptionUpdate(sub, "PAST_DUE");
        break;
      }
      case "invoice.payment_succeeded": {
        const inv = event.data.object as Stripe.Invoice;
        const subId = extractSubscriptionId(inv);
        if (!subId) break;
        const sub = await stripe.subscriptions.retrieve(subId);
        await applySubscriptionUpdate(sub, "ACTIVE");
        break;
      }
      default:
        // Acknowledge so Stripe stops retrying.
        break;
    }
  } catch (err) {
    // Log only; return 500 so Stripe retries the event.
    console.error("Webhook handler error:", err);
    return NextResponse.json(
      { error: "Webhook handler error." },
      { status: 500 },
    );
  }

  return NextResponse.json({ received: true });
}
