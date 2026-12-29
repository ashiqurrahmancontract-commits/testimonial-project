"use client";

// src/app/billing/_components/billing-checkout-button.tsx
//
// Client component that POSTs to /api/billing/checkout and redirects the
// user to the returned Stripe Checkout URL. Shows an inline error if the
// request fails (e.g. billing unconfigured).

import { useState, useTransition } from "react";
import { useI18n } from "@/lib/i18n/provider";
import { Button, Spinner } from "@/app/_components/ui";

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
  const { t } = useI18n();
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
        setError(t("create.errorNetwork"));
        return;
      }
      let data: { url?: string; error?: string };
      try {
        data = (await res.json()) as { url?: string; error?: string };
      } catch {
        setError(t("create.errorInvalid"));
        return;
      }
      if (res.ok && data.url) {
        window.location.href = data.url;
        return;
      }
      setError(data.error ?? t("billing.checkoutError"));
    });
  }

  return (
    <div>
      <Button
        type="button"
        onClick={onClick}
        disabled={disabled || isPending}
        full
        size="lg"
      >
        {isPending ? (
          <>
            <Spinner className="size-4" />
            {t("common.loading")}
          </>
        ) : disabled ? (
          (disabledLabel ?? t("billing.activate"))
        ) : (
          t("billing.activate")
        )}
      </Button>
      {error ? (
        <p
          role="alert"
          className="mt-3 flex items-start gap-1.5 text-[12.5px] font-medium text-[var(--danger-fg)]"
        >
          <span className="mt-1.5 inline-block size-1.5 flex-none rounded-full bg-[var(--danger)]" />
          {error}
        </p>
      ) : null}
    </div>
  );
}
