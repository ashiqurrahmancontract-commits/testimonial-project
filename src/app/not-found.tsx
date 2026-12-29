// src/app/not-found.tsx
//
// Root-level 404 page for any route that has no specific not-found
// handler.

import { PageShell } from "./_components/page-shell";
import { NotFoundPanel } from "./_components/not-found";

export default function RootNotFound() {
  return (
    <PageShell>
      <div className="mx-auto flex w-full max-w-xl flex-1 items-center justify-center px-4 py-16 sm:px-6 sm:py-24">
        <NotFoundPanel
          titleKey="notFound.root.title"
          bodyKey="notFound.root.body"
          ctaKey="notFound.cta"
        />
      </div>
    </PageShell>
  );
}
