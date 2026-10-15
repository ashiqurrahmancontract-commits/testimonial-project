// src/app/billing/_components/billing-checkout-button.tsx
//
// Step 5 — Client component that POSTs to /api/billing/checkout and
// redirects the user to the returned Stripe Checkout URL. Shows an
// inline error if the request fails (e.g. billing unconfigured).

"use client";

import { useState, useTransition } from "react";

export function BillingCheckoutButton({
  spaceId,
  period,
  disabled = false,
  disabledLabel,
}: {
  spaceId: string;
  period: "monthly" | "annual";
  disabled?: boolean;
  disabledLabel?: string;
}) {
  const [error, setError] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();

  function onClick() {
    setError(null);
    startTransition(async () => {
      let res: Response;
      try {
        res = await fetch("/api/billing/checkout", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ space_id: spaceId, period }),
        });
      } catch {
        setError(
          "Could not reach the server. Check your connection and try again.",
        );
        return;
      }
      let data: { url?: string; error?: string };
      try {
        data = (await res.json()) as { url?: string; error?: string };
      } catch {
        setError("The server returned an invalid response.");
        return;
      }
      if (res.ok && data.url) {
        window.location.href = data.url;
        return;
      }
      setError(
        data.error ??
          "Could not start checkout. Please try again in a moment.",
      );
    });
  }

  return (
    <div>
      <button
        type="button"
        onClick={onClick}
        disabled={disabled || isPending}
        className="inline-flex w-full items-center justify-center gap-2 rounded-lg bg-[var(--accent)] px-4 py-2.5 text-sm font-semibold text-white shadow-[var(--shadow-soft)] transition hover:bg-[var(--accent-hover)] focus:outline-none focus:ring-2 focus:ring-[var(--accent)] focus:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-60"
      >
        {isPending
          ? "Opening checkout…"
          : disabled
            ? (disabledLabel ?? "Activate Pro")
            : "Activate Pro"}
      </button>
      {error && (
        <p
          role="alert"
          className="mt-2 flex items-start gap-1.5 text-[11px] text-[var(--danger)]"
        >
          <span className="mt-0.5 inline-block size-1.5 flex-none rounded-full bg-[var(--danger)]" />
          {error}
        </p>
      )}
    </div>
  );
}
