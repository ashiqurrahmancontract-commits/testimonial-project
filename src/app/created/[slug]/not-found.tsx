// src/app/created/[slug]/not-found.tsx
//
// Not-found UI for the success route. Rendered when the slug in the URL
// does not match any TestimonialSpace row.

import { PageShell } from "@/app/_components/page-shell";
import { NotFoundPanel } from "@/app/_components/not-found";

export default function CreatedNotFound() {
  return (
    <PageShell>
      <div className="mx-auto flex w-full max-w-xl flex-1 items-center justify-center px-4 py-16 sm:px-6 sm:py-24">
        <NotFoundPanel
          titleKey="notFound.created.title"
          bodyKey="notFound.created.body"
          ctaKey="notFound.public.cta"
        />
      </div>
    </PageShell>
  );
}
