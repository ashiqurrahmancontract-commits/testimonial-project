// src/app/s/[slug]/not-found.tsx
//
// Not-found UI for the public submission page. Rendered when the slug
// does not match any TestimonialSpace row.

import { PageShell } from "@/app/_components/page-shell";
import { NotFoundPanel } from "@/app/_components/not-found";

export default function PublicSpaceNotFound() {
  return (
    <PageShell minimal>
      <div className="mx-auto flex w-full max-w-xl flex-1 items-center justify-center px-4 py-16 sm:px-6 sm:py-24">
        <NotFoundPanel
          titleKey="notFound.public.title"
          bodyKey="notFound.public.body"
          hintKey="notFound.public.hint"
          ctaKey="notFound.public.cta"
          minimal
        />
      </div>
    </PageShell>
  );
}
