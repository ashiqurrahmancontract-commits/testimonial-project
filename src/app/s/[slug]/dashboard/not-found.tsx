// src/app/s/[slug]/dashboard/not-found.tsx
//
// Not-found UI for the coach dashboard. Rendered when the slug does not
// match any TestimonialSpace row.

import { PageShell } from "@/app/_components/page-shell";
import { NotFoundPanel } from "@/app/_components/not-found";

export default function DashboardNotFound() {
  return (
    <PageShell nav={[{ href: "/", labelKey: "nav.allSpaces" }]}>
      <div className="mx-auto flex w-full max-w-xl flex-1 items-center justify-center px-4 py-16 sm:px-6 sm:py-24">
        <NotFoundPanel
          titleKey="notFound.dashboard.title"
          bodyKey="notFound.dashboard.body"
          ctaKey="notFound.cta"
        />
      </div>
    </PageShell>
  );
}
