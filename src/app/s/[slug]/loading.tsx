// src/app/s/[slug]/loading.tsx
//
// Loading state for the public testimonial page.
//
// Rendered while the space and its testimonials are being fetched. The
// layout mirrors the real page — branding header on the left, form on the
// right, testimonial cards below — so the page does not jump when the
// content arrives.

import { PageShell } from "@/app/_components/page-shell";
import { Skeleton } from "@/app/_components/ui";

export default function PublicSpaceLoading() {
  return (
    <PageShell minimal>
      <div className="mx-auto w-full max-w-6xl px-4 py-10 sm:px-6 sm:py-14 lg:px-8">
        {/* Branding header */}
        <div className="animate-fade-up">
          <Skeleton className="h-4 w-32" />
          <Skeleton className="mt-5 h-9 w-3/4 max-w-xl sm:h-11" />
          <Skeleton className="mt-4 h-4 w-full max-w-2xl" />
          <Skeleton className="mt-2 h-4 w-2/3 max-w-xl" />
        </div>

        {/* Form + testimonials */}
        <div className="mt-10 grid gap-8 lg:grid-cols-[minmax(0,1fr)_minmax(0,26rem)] lg:gap-10">
          <div className="order-2 space-y-4 lg:order-1">
            <Skeleton className="h-5 w-32" />
            {[0, 1].map((i) => (
              <div
                key={i}
                className="rounded-[var(--radius-xl)] border border-[var(--border)] bg-[var(--surface)] p-6"
              >
                <Skeleton className="h-4 w-24" />
                <Skeleton className="mt-4 h-4 w-full" />
                <Skeleton className="mt-2 h-4 w-11/12" />
                <Skeleton className="mt-2 h-4 w-2/3" />
                <Skeleton className="mt-6 h-3 w-28" />
              </div>
            ))}
          </div>

          <div className="order-1 lg:order-2">
            <div className="rounded-[var(--radius-xl)] border border-[var(--border)] bg-[var(--surface)] p-6 shadow-[var(--shadow-md)] sm:p-9">
              <Skeleton className="h-6 w-48" />
              <Skeleton className="mt-3 h-4 w-full" />
              <Skeleton className="mt-8 h-10 w-full" />
              <Skeleton className="mt-5 h-24 w-full" />
              <Skeleton className="mt-6 h-10 w-32" />
            </div>
          </div>
        </div>
      </div>
    </PageShell>
  );
}
