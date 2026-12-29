// src/app/billing/loading.tsx
//
// Loading state for the pricing page.

import { PageShell } from "@/app/_components/page-shell";
import { Skeleton } from "@/app/_components/ui";

export default function BillingLoading() {
  return (
    <PageShell>
      <div className="mx-auto w-full max-w-5xl px-4 py-12 sm:px-6 sm:py-16 lg:px-8">
        <div className="text-center">
          <Skeleton className="mx-auto h-4 w-24" />
          <Skeleton className="mx-auto mt-5 h-10 w-3/4 max-w-xl" />
          <Skeleton className="mx-auto mt-4 h-4 w-full max-w-lg" />
        </div>

        <div className="mt-12 grid gap-6 md:grid-cols-2">
          {[0, 1].map((i) => (
            <div
              key={i}
              className="rounded-[var(--radius-xl)] border border-[var(--border)] bg-[var(--surface)] p-7 shadow-[var(--shadow-md)]"
            >
              <Skeleton className="h-4 w-20" />
              <Skeleton className="mt-4 h-10 w-32" />
              <Skeleton className="mt-2 h-3 w-24" />
              <Skeleton className="mt-6 h-3 w-full" />
              <Skeleton className="mt-2 h-3 w-11/12" />
              <Skeleton className="mt-2 h-3 w-3/4" />
              <Skeleton className="mt-8 h-11 w-full" />
            </div>
          ))}
        </div>

        <div className="mx-auto mt-14 max-w-2xl space-y-4">
          {[0, 1, 2].map((i) => (
            <div
              key={i}
              className="rounded-[var(--radius-lg)] border border-[var(--border)] bg-[var(--surface)] p-5"
            >
              <Skeleton className="h-4 w-40" />
              <Skeleton className="mt-3 h-3 w-full" />
            </div>
          ))}
        </div>
      </div>
    </PageShell>
  );
}
