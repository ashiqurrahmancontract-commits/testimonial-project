// src/app/created/[slug]/page.tsx
//
// The success page shown right after a coach creates a space.
//
// It answers one question — "what do I do now?" — by putting the share
// link front and centre, with the next three steps underneath. Server
// Component: the space is read from the database, and notFound() handles
// an unknown slug.

import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { prisma } from "@/lib/db";
import { PageShell } from "@/app/_components/page-shell";
import { Translated, TranslatedText } from "@/app/_components/translated-text";
import {
  ArrowRightIcon,
  Card,
  CheckIcon,
  ExternalIcon,
  HomeIcon,
  LinkIcon,
  UsersIcon,
} from "@/app/_components/ui";
import { CopyVisitButtons } from "./_components/copy-visit-buttons";

type Params = { slug: string };

// Per-slug success page — must always read fresh DB. With cacheComponents
// enabled the supported opt-out is `instant = false` (blocking render).
export const instant = false;

export async function generateMetadata({
  params,
}: {
  params: Promise<Params>;
}): Promise<Metadata> {
  const { slug } = await params;
  const space = await prisma.testimonialSpace.findUnique({
    where: { slug },
    select: { title: true },
  });
  return {
    title: space ? `${space.title}` : "Space not found",
    description: space
      ? `Your testimonial space "${space.title}" is ready. Share the link to start collecting testimonials.`
      : "This testimonial space could not be found.",
  };
}

export default async function CreatedSpacePage({
  params,
}: {
  params: Promise<Params>;
}) {
  const { slug } = await params;
  const space = await prisma.testimonialSpace.findUnique({
    where: { slug },
    select: {
      id: true,
      title: true,
      custom_message: true,
      slug: true,
      created_at: true,
    },
  });

  if (!space) notFound();

  // Public URL. NEXT_PUBLIC_APP_URL wins when configured (production),
  // otherwise we fall back to localhost for local development.
  const origin =
    process.env.NEXT_PUBLIC_APP_URL?.replace(/\/$/, "") ??
    "http://localhost:3000";
  const publicUrl = `${origin}/s/${space.slug}`;
  const publicHref = `/s/${space.slug}`;

  const nextSteps = [
    {
      icon: <UsersIcon className="size-5" />,
      title: "created.next1.title",
      body: "created.next1.body",
    },
    {
      icon: <CheckIcon className="size-5" />,
      title: "created.next2.title",
      body: "created.next2.body",
    },
    {
      icon: <LinkIcon className="size-5" />,
      title: "created.next3.title",
      body: "created.next3.body",
    },
    {
      icon: <HomeIcon className="size-5" />,
      title: "created.next4.title",
      body: "created.next4.body",
      href: "/",
    },
  ] as const;

  return (
    <PageShell
      nav={[
        { href: "/", labelKey: "nav.allSpaces" },
        { href: "/billing", labelKey: "nav.pricing" },
      ]}
    >
      <div className="mx-auto w-full max-w-3xl px-4 py-14 sm:px-6 sm:py-20 lg:px-8">
        {/* Success hero */}
        <div className="animate-fade-up text-center">
          <span className="mx-auto flex size-16 items-center justify-center rounded-full bg-[var(--success-soft)] text-[var(--success-fg)] shadow-[var(--shadow-sm)]">
            <CheckIcon className="size-8" />
          </span>
          <h1 className="mt-7 text-balance text-2xl font-bold tracking-tight text-[var(--foreground)] sm:text-3xl lg:text-[2.3rem] lg:leading-[1.15]">
            <Translated
              k="created.title"
              fallback="Your space is ready"
            />
          </h1>
          <TranslatedText
            k="created.subtitle"
            fallback="Share this link with your customers. Every testimonial they send will appear in your dashboard."
            as="p"
            className="mx-auto mt-4 max-w-xl text-pretty text-[15.5px] leading-relaxed text-[var(--text-muted)]"
          />
        </div>

        {/* The shareable link */}
        <Card className="animate-fade-up mt-10 p-6 sm:p-8">
          <p className="text-[11px] font-bold uppercase tracking-[0.14em] text-[var(--crimson)]">
            <Translated k="created.publicUrl" fallback="Public link" />
          </p>

          <div className="mt-3.5 flex items-center gap-3 rounded-[var(--radius-md)] border border-[var(--border-strong)] bg-[var(--surface-muted)] px-4 py-3.5">
            <LinkIcon className="size-4 flex-none text-[var(--text-subtle)]" />
            <code
              aria-label={`${"Public URL"}: ${publicUrl}`}
              className="min-w-0 flex-1 truncate font-mono text-[13px] text-[var(--foreground)] sm:text-[14px]"
            >
              {publicUrl}
            </code>
          </div>

          <div className="mt-5">
            <CopyVisitButtons url={publicUrl} visitHref={publicHref} />
          </div>

          <div className="mt-6 flex flex-wrap items-center gap-x-5 gap-y-2 border-t border-[var(--border)] pt-4 text-[12.5px] text-[var(--text-subtle)]">
            <span>
              <Translated k="created.slug" fallback="Space ID" />{" "}
              <code className="rounded bg-[var(--surface-muted)] px-1.5 py-0.5 font-mono text-[11.5px] text-[var(--text-muted)]">
                {space.slug}
              </code>
            </span>
            <Link
              href={`/s/${space.slug}/dashboard`}
              className="inline-flex items-center gap-1 font-semibold text-[var(--crimson)] transition hover:gap-1.5"
            >
              <Translated k="nav.dashboard" fallback="Dashboard" />
              <ArrowRightIcon className="size-3.5" />
            </Link>
          </div>
        </Card>

        {/* What the space looks like */}
        <Card className="animate-fade-up mt-6 p-6 sm:p-8">
          <h2 className="text-[16.5px] font-semibold tracking-tight text-[var(--foreground)]">
            {space.title}
          </h2>
          {space.custom_message ? (
            <p className="mt-2.5 whitespace-pre-line text-[14.5px] leading-relaxed text-[var(--text-muted)]">
              {space.custom_message}
            </p>
          ) : null}
        </Card>

        {/* Next steps */}
        <section className="mt-12">
          <h2 className="text-[17px] font-semibold tracking-tight text-[var(--foreground)]">
            <Translated k="created.nextTitle" fallback="What to do next" />
          </h2>
          <ul className="stagger mt-5 grid gap-3 sm:grid-cols-2">
            {nextSteps.map((step, i) => {
              const inner = (
                <>
                  <span className="mt-0.5 flex size-9 flex-none items-center justify-center rounded-[var(--radius-md)] bg-[var(--crimson-soft)] text-[var(--crimson)] transition-colors duration-300 group-hover:bg-[var(--crimson)] group-hover:text-white">
                    {step.icon}
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="block text-[14.5px] font-semibold text-[var(--foreground)]">
                      <Translated k={step.title} />
                    </span>
                    <span className="mt-1 block text-[13px] leading-relaxed text-[var(--text-muted)]">
                      <Translated k={step.body} />
                    </span>
                  </span>
                </>
              );

              return (
                <li key={step.title} style={{ "--i": i } as React.CSSProperties}>
                  {"href" in step && step.href ? (
                    <Link
                      href={step.href}
                      className="group flex h-full items-start gap-3.5 rounded-[var(--radius-lg)] border border-[var(--border)] bg-[var(--surface)] p-5 shadow-[var(--shadow-xs)] transition-all duration-300 ease-[var(--ease-out)] hover:-translate-y-0.5 hover:border-[var(--border-strong)] hover:shadow-[var(--shadow-sm)]"
                    >
                      {inner}
                    </Link>
                  ) : (
                    <div className="group flex h-full items-start gap-3.5 rounded-[var(--radius-lg)] border border-[var(--border)] bg-[var(--surface)] p-5 shadow-[var(--shadow-xs)] transition-all duration-300 ease-[var(--ease-out)] hover:-translate-y-0.5 hover:border-[var(--border-strong)] hover:shadow-[var(--shadow-sm)]">
                      {inner}
                    </div>
                  )}
                </li>
              );
            })}
          </ul>
        </section>

        {/* Secondary actions */}
        <div className="mt-10 flex flex-col gap-2.5 sm:flex-row sm:justify-center">
          <Link
            href={`/s/${space.slug}`}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex h-11 items-center justify-center gap-2 rounded-full border border-[var(--border-strong)] bg-[var(--surface)] px-5 text-[14px] font-semibold text-[var(--foreground)] transition hover:border-[var(--crimson)] hover:text-[var(--crimson)]"
          >
            <Translated k="created.openPage" fallback="Open public page" />
            <ExternalIcon className="size-4" />
          </Link>
          <Link
            href="/"
            className="inline-flex h-11 items-center justify-center gap-2 rounded-full px-5 text-[14px] font-semibold text-[var(--crimson)] transition hover:bg-[var(--crimson-soft)]"
          >
            <Translated k="nav.allSpaces" fallback="All spaces" />
            <ArrowRightIcon className="size-4" />
          </Link>
        </div>
      </div>
    </PageShell>
  );
}
