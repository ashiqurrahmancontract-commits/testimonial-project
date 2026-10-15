// src/app/api/billing/checkout/route.ts
//
// Step 5 — Create a Stripe Checkout session for a given space. The client
// (the /billing page or the dashboard CTA) POSTs { space_id, period } and
// receives { url }. Redirecting the user to that URL is what opens the
// Stripe-hosted checkout page.
//
// When billing is unconfigured (env vars missing) we return 503 so the
// caller can show a friendly "set STRIPE_SECRET_KEY to test" message
// instead of pretending a payment is in progress.
//
// No authentication: ownership is implied by the space_id in the body.
// In v1 with no coach login, anyone with the space_id can open a checkout
// for that space. This is acceptable for the local-only course demo
// (per PRD §10 "Payments, subscriptions, or billing" provisional status
// and §11.1 "Coach login required? No in v1.").

import { NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/db";
import { getBillingConfig, getStripe } from "@/lib/billing";

export const instant = false; // dynamic; reads DB and env

const checkoutSchema = z.object({
  space_id: z.string().min(1).max(64),
  period: z.enum(["monthly", "annual"]).default("monthly"),
});

export async function POST(req: Request) {
  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json(
      { error: "Invalid JSON body." },
      { status: 400 },
    );
  }

  const parsed = checkoutSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: "Invalid request. Expected { space_id, period }." },
      { status: 400 },
    );
  }
  const { space_id, period } = parsed.data;

  const cfg = getBillingConfig();
  if (!cfg.configured) {
    return NextResponse.json(
      {
        error:
          "Billing is not configured. Set STRIPE_SECRET_KEY, STRIPE_WEBHOOK_SECRET, and NEXT_PUBLIC_APP_URL to test the checkout flow.",
      },
      { status: 503 },
    );
  }

  const space = await prisma.testimonialSpace.findUnique({
    where: { id: space_id },
  });
  if (!space) {
    return NextResponse.json(
      { error: "Space not found." },
      { status: 404 },
    );
  }

  const stripe = getStripe();
  if (!stripe) {
    return NextResponse.json(
      { error: "Stripe client unavailable." },
      { status: 503 },
    );
  }

  const amount = period === "annual" ? cfg.annualCents : cfg.monthlyCents;
  // 1) Build a Stripe Price ad-hoc. Using prices.create per-session keeps
  //    the integration stateless — we don't need to manage a Price catalog
  //    in the Stripe dashboard. The product name is stable so analytics
  //    in the Stripe dashboard still group correctly.
  const product = await stripe.products.create({
    name: "Testimonial Spaces · Pro",
    description:
      "Activate your testimonial space. Public submissions, dashboard, edit, and analytics.",
  });
  const price = await stripe.prices.create({
    product: product.id,
    currency: cfg.currency,
    unit_amount: amount,
    recurring: {
      interval: period === "annual" ? "year" : "month",
    },
  });

  // 2) Reuse an existing customer if we already created one for this space.
  let customerId = space.stripe_customer_id;
  if (!customerId) {
    const customer = await stripe.customers.create({
      // No email is collected in v1 (the coach has no account). We use
      // the space id as the external reference so multiple spaces owned
      // by the same coach don't collide.
      metadata: { space_id: space.id, space_slug: space.slug },
    });
    customerId = customer.id;
    await prisma.testimonialSpace.update({
      where: { id: space.id },
      data: { stripe_customer_id: customerId },
    });
  }

  // 3) Create the Checkout session. The success URL goes through
  //    /billing/return so the server can read the session and confirm
  //    the subscription, but the webhook is still the source of truth.
  const successUrl = new URL("/billing/return", cfg.appUrl);
  successUrl.searchParams.set("space_id", space.id);
  successUrl.searchParams.set("session_id", "{CHECKOUT_SESSION_ID}");
  const cancelUrl = new URL("/billing", cfg.appUrl);
  cancelUrl.searchParams.set("space_id", space.id);
  cancelUrl.searchParams.set("status", "canceled");

  const session = await stripe.checkout.sessions.create({
    mode: "subscription",
    customer: customerId,
    line_items: [{ price: price.id, quantity: 1 }],
    success_url: successUrl.toString(),
    cancel_url: cancelUrl.toString(),
    // Pass the space id through to the subscription so the webhook can
    // find the row even when the customer is reused for a second space.
    subscription_data: {
      metadata: { space_id: space.id, space_slug: space.slug },
    },
    metadata: { space_id: space.id, space_slug: space.slug },
    // The customer can change their plan from the Stripe-hosted portal;
    // we never ask for a billing address in v1.
    allow_promotion_codes: true,
  });

  return NextResponse.json({ url: session.url });
}
