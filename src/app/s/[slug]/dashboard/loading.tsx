// src/app/s/[slug]/dashboard/loading.tsx
//
// Loading state for the owner dashboard.

import { PageShell } from "@/app/_components/page-shell";
import { Skeleton } from "@/app/_components/ui";

export default function DashboardLoading() {
  return (
    <PageShell>
      <div className="mx-auto w-full max-w-6xl px-4 py-10 sm:px-6 sm:py-12 lg:px-8">
        {/* Page heading */}
        <Skeleton className="h-4 w-24" />
        <Skeleton className="mt-4 h-9 w-2/3 max-w-xl" />

        {/* Stat tiles */}
        <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {[0, 1, 2, 3].map((i) => (
            <div
              key={i}
              className="rounded-[var(--radius-lg)] border border-[var(--border)] bg-[var(--surface)] p-5"
            >
              <Skeleton className="h-3 w-20" />
              <Skeleton className="mt-3 h-8 w-16" />
              <Skeleton className="mt-3 h-3 w-28" />
            </div>
          ))}
        </div>

        {/* Share link */}
        <div className="mt-6 rounded-[var(--radius-xl)] border border-[var(--border)] bg-[var(--surface)] p-6">
          <Skeleton className="h-4 w-32" />
          <Skeleton className="mt-4 h-11 w-full" />
        </div>

        {/* Testimonials list */}
        <div className="mt-8 space-y-4">
          {[0, 1, 2].map((i) => (
            <div
              key={i}
              className="rounded-[var(--radius-xl)] border border-[var(--border)] bg-[var(--surface)] p-6"
            >
              <div className="flex items-center justify-between gap-3">
                <Skeleton className="h-5 w-32" />
                <Skeleton className="h-4 w-20" />
              </div>
              <Skeleton className="mt-4 h-4 w-full" />
              <Skeleton className="mt-2 h-4 w-3/4" />
            </div>
          ))}
        </div>
      </div>
    </PageShell>
  );
}
