// src/lib/billing.ts
//
// Step 5 — Billing helper for the Testimonial Collection Platform.
//
// This module is the single source of truth for:
//   - Reading billing configuration from the environment.
//   - Determining whether a space is currently "live" (can accept submissions
//     and show its dashboard).
//   - Formatting prices in the UI.
//
// Design notes:
//   * The platform has no authentication in v1 (per PRD §11.1, "Coach login
//     required? No in v1."). Subscription ownership is therefore pinned to
//     the space itself: stripe_customer_id and stripe_subscription_id live
//     on the TestimonialSpace row, and the same row holds the billing_status.
//   * No real Stripe key is required for the app to start. When env vars
//     are absent, getBillingConfig() returns { configured: false } and the
//     API routes degrade safely to HTTP 503. The /billing page stays
//     viewable. This means the feature works end-to-end with Stripe test
//     keys and never pretends to take real payments in production unless
//     a live key is configured.
//   * All Stripe interaction goes through lazy getters so the SDK is never
//     imported on the client and never crashes the server boot.
//
// This module is intended to be imported only from server-side files
// (API routes, Server Components, server actions). Do not import it
// from a Client Component — the Stripe SDK is server-only.

import Stripe from "stripe";
import type { TestimonialSpace, BillingStatus } from "@/generated/prisma/client";

// ----------------------------------------------------------------------------
// Configuration

export type BillingConfig = {
  /** Stripe REST API key (test mode in dev). */
  secretKey: string;
  /** Webhook signing secret (used to verify Stripe webhook events). */
  webhookSecret: string;
  /** Public site origin used to build success/cancel URLs. */
  appUrl: string;
  /** Monthly Pro price in the smallest currency unit (cents). */
  monthlyCents: number;
  /** Annual Pro price in cents. */
  annualCents: number;
  /** Three-letter currency code (ISO 4217). */
  currency: string;
  /** True only when secretKey, webhookSecret, and appUrl are all set. */
  configured: true;
};

export type BillingConfigMissing = { configured: false };

function readInt(name: string, fallback: number): number {
  const raw = process.env[name];
  if (!raw) return fallback;
  const n = Number(raw);
  return Number.isFinite(n) && n > 0 ? Math.round(n) : fallback;
}

/**
 * Returns the billing configuration iff all required env vars are set.
 * Never throws. The UI uses this to decide whether to show "configure
 * billing to continue" or "Activate Pro" copy.
 */
export function getBillingConfig(): BillingConfig | BillingConfigMissing {
  const secretKey = process.env.STRIPE_SECRET_KEY;
  const webhookSecret = process.env.STRIPE_WEBHOOK_SECRET;
  const appUrl = process.env.NEXT_PUBLIC_APP_URL ?? process.env.APP_URL;
  if (!secretKey || !webhookSecret || !appUrl) {
    return { configured: false };
  }
  return {
    configured: true,
    secretKey,
    webhookSecret,
    appUrl,
    monthlyCents: readInt("BILLING_PRO_PRICE_MONTHLY_CENTS", 1900),
    annualCents: readInt("BILLING_PRO_PRICE_ANNUAL_CENTS", 19000),
    currency: (process.env.BILLING_CURRENCY ?? "usd").toLowerCase(),
  };
}

/**
 * Lazily construct a Stripe client. Server-only. Returns null when
 * unconfigured so callers can return 503 safely.
 */
let _stripe: Stripe | null = null;
export function getStripe(): Stripe | null {
  const cfg = getBillingConfig();
  if (!cfg.configured) return null;
  if (!_stripe) {
    _stripe = new Stripe(cfg.secretKey, {
      // Pin the API version so a future SDK upgrade cannot silently
      // change webhook field shapes we depend on. This matches the version
      // the installed SDK was built against.
      apiVersion: "2026-09-30.endive",
      typescript: true,
    });
  }
  return _stripe;
}

// ----------------------------------------------------------------------------
// Domain helpers

/**
 * The only status that allows new submissions and dashboard write actions.
 * ACTIVE and PAST_DUE keep the dashboard readable; only ACTIVE accepts new
 * submissions. CANCELED hides everything except an "activate billing" CTA.
 * FREE is the default for every newly created space.
 */
export function isSpaceAcceptingSubmissions(
  space: Pick<TestimonialSpace, "billing_status">,
): boolean {
  return space.billing_status === ("ACTIVE" satisfies BillingStatus);
}

export function isDashboardReadable(
  space: Pick<TestimonialSpace, "billing_status">,
): boolean {
  return (
    space.billing_status === ("ACTIVE" satisfies BillingStatus) ||
    space.billing_status === ("PAST_DUE" satisfies BillingStatus)
  );
}

/**
 * Human-readable status label for the coach dashboard.
 */
export function billingStatusLabel(s: BillingStatus): string {
  switch (s) {
    case "FREE":
      return "Free preview";
    case "ACTIVE":
      return "Active · Pro";
    case "PAST_DUE":
      return "Payment past due";
    case "CANCELED":
      return "Canceled";
    default:
      return "Unknown";
  }
}

// ----------------------------------------------------------------------------
// UI formatting

export function formatPriceCents(
  cents: number,
  currency: string = "usd",
  locale: string = "en-US",
): string {
  return new Intl.NumberFormat(locale, {
    style: "currency",
    currency: currency.toUpperCase(),
  }).format(cents / 100);
}
