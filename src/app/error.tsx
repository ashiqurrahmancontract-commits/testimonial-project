"use client";

// src/app/error.tsx
//
// Root error boundary. Catches render/runtime errors in the app and
// offers a retry rather than showing Next.js's default error page.
//
// The copy is bilingual.

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { useI18n } from "@/lib/i18n/provider";
import { Button, Card } from "./_components/ui";

export default function GlobalError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  const { t } = useI18n();
  const router = useRouter();

  useEffect(() => {
    // Log to the console so the failure is visible during development.
    console.error("Unhandled application error:", error);
  }, [error]);

  return (
    <div className="flex min-h-dvh flex-col bg-[var(--background)] text-[var(--foreground)]">
      <main className="mx-auto flex w-full max-w-xl flex-1 items-center justify-center px-4 py-16 sm:px-6 sm:py-24">
        <Card className="w-full p-8 text-center sm:p-11">
          <span className="mx-auto flex size-16 items-center justify-center rounded-full bg-[var(--danger-soft)] text-[var(--danger-fg)]">
            <svg
              className="size-8"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.8"
              strokeLinecap="round"
              aria-hidden="true"
            >
              <path d="M12 8v5M12 16.5v.5" />
              <circle cx="12" cy="12" r="9" />
            </svg>
          </span>

          <h1 className="mt-6 text-balance text-2xl font-bold tracking-tight text-[var(--foreground)]">
            {t("create.errorTitle")}
          </h1>
          <p className="mx-auto mt-3 max-w-sm text-pretty text-[14.5px] leading-relaxed text-[var(--text-muted)]">
            {t("create.errorGeneric")}
          </p>

          {error.digest ? (
            <p className="mt-4 font-mono text-[11.5px] text-[var(--text-subtle)]">
              {error.digest}
            </p>
          ) : null}

          <div className="mt-8 flex flex-col items-stretch justify-center gap-2.5 sm:flex-row">
            <Button onClick={reset} size="lg">
              {t("common.retry")}
            </Button>
            <Button
              variant="secondary"
              size="lg"
              onClick={() => {
                router.push("/");
              }}
            >
              {t("common.backToHome")}
            </Button>
          </div>
        </Card>
      </main>
    </div>
  );
}
