// src/app/created/[slug]/loading.tsx
//
// Loading state for the "space created" confirmation page.

import { PageShell } from "@/app/_components/page-shell";
import { Skeleton } from "@/app/_components/ui";

export default function CreatedLoading() {
  return (
    <PageShell>
      <div className="mx-auto w-full max-w-3xl px-4 py-12 sm:px-6 sm:py-16 lg:px-8">
        <div className="text-center">
          <Skeleton className="mx-auto size-14 rounded-full" />
          <Skeleton className="mx-auto mt-6 h-9 w-3/4 max-w-lg" />
          <Skeleton className="mx-auto mt-4 h-4 w-full max-w-md" />
        </div>

        <div className="mt-10 rounded-[var(--radius-xl)] border border-[var(--border)] bg-[var(--surface)] p-6 shadow-[var(--shadow-md)] sm:p-8">
          <Skeleton className="h-4 w-28" />
          <Skeleton className="mt-4 h-6 w-24" />
          <Skeleton className="mt-2 h-4 w-40" />
          <Skeleton className="mt-6 h-11 w-full" />
          <Skeleton className="mt-3 h-11 w-full" />
        </div>

        <div className="mt-6 grid gap-4 sm:grid-cols-3">
          {[0, 1, 2].map((i) => (
            <div
              key={i}
              className="rounded-[var(--radius-lg)] border border-[var(--border)] bg-[var(--surface)] p-5"
            >
              <Skeleton className="size-7" />
              <Skeleton className="mt-4 h-4 w-24" />
              <Skeleton className="mt-2 h-3 w-full" />
            </div>
          ))}
        </div>
      </div>
    </PageShell>
  );
}
