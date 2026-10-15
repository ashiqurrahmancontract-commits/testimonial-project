// src/app/api/billing/portal/route.ts
//
// Step 5 — Open the Stripe Customer Portal for a space that already has a
// subscription. Returns { url } for the dashboard's "Manage subscription"
// button. Same degradation rules as /api/billing/checkout: 503 when
// billing is unconfigured.

import { NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/db";
import { getBillingConfig, getStripe } from "@/lib/billing";

export const instant = false;

const schema = z.object({ space_id: z.string().min(1).max(64) });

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
  const parsed = schema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: "Invalid request. Expected { space_id }." },
      { status: 400 },
    );
  }

  const cfg = getBillingConfig();
  if (!cfg.configured) {
    return NextResponse.json(
      { error: "Billing is not configured." },
      { status: 503 },
    );
  }

  const space = await prisma.testimonialSpace.findUnique({
    where: { id: parsed.data.space_id },
  });
  if (!space || !space.stripe_customer_id) {
    return NextResponse.json(
      { error: "No billing customer for this space." },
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

  const portal = await stripe.billingPortal.sessions.create({
    customer: space.stripe_customer_id,
    return_url: new URL(`/s/${space.slug}/dashboard`, cfg.appUrl).toString(),
  });

  return NextResponse.json({ url: portal.url });
}
