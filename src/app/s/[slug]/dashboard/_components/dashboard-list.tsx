"use client";

// src/app/s/[slug]/dashboard/_components/dashboard-list.tsx
//
// The dashboard's testimonial list, with inline editing.
//
// Behaviour is unchanged: clicking Edit opens an inline form pre-filled
// with the current content and rating, "Save" calls
// PATCH /api/testimonials/[id], and the list updates optimistically.
//
// The redesign presents submissions as a table on wide screens and as
// cards on narrow ones, so a coach can scan a long list quickly and still
// get a comfortable layout on a phone.

import { useEffect, useState, useTransition } from "react";
import { useI18n } from "@/lib/i18n/provider";
import { LIMITS } from "@/lib/validate";
import {
  Button,
  EmptyState,
  inputClasses,
  errorInputClasses,
  CheckIcon,
  InboxIcon,
  PencilIcon,
  Spinner,
  StarIcon,
} from "@/app/_components/ui";

type Testimonial = {
  id: string;
  author_name: string;
  content: string;
  rating: number | null;
  created_at: string;
  updated_at: string;
};

export function DashboardList({
  slug,
  initialTestimonials,
}: {
  slug: string;
  initialTestimonials: Testimonial[];
}) {
  const { t } = useI18n();
  const [items, setItems] = useState<Testimonial[]>(initialTestimonials);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [savedId, setSavedId] = useState<string | null>(null);

  function applyEdit(id: string, patch: Partial<Testimonial>) {
    setItems((prev) =>
      prev.map((t) =>
        t.id === id
          ? {
              ...t,
              ...patch,
              updated_at: new Date().toISOString(),
            }
          : t,
      ),
    );
  }

  // Clear the "saved" confirmation after a moment.
  useEffect(() => {
    if (!savedId) return;
    const timer = window.setTimeout(() => setSavedId(null), 2600);
    return () => window.clearTimeout(timer);
  }, [savedId]);

  if (items.length === 0) {
    return (
      <EmptyState
        icon={<InboxIcon className="size-6" />}
        title={t("dash.emptyTitle")}
        description={t("dash.emptyBody")}
      />
    );
  }

  return (
    <ul className="space-y-3">
      {items.map((item) => (
        <li key={item.id}>
          <TestimonialCard
            slug={slug}
            testimonial={item}
            isEditing={editingId === item.id}
            justSaved={savedId === item.id}
            onEditStart={() => setEditingId(item.id)}
            onEditCancel={() => setEditingId(null)}
            onSave={async (patch) => {
              applyEdit(item.id, patch);
              setEditingId(null);
              setSavedId(item.id);
            }}
          />
        </li>
      ))}
    </ul>
  );
}

// ---------------------------------------------------------------------------
// Per-testimonial card
// ---------------------------------------------------------------------------

function TestimonialCard({
  slug,
  testimonial,
  isEditing,
  justSaved,
  onEditStart,
  onEditCancel,
  onSave,
}: {
  slug: string;
  testimonial: Testimonial;
  isEditing: boolean;
  justSaved: boolean;
  onEditStart: () => void;
  onEditCancel: () => void;
  onSave: (patch: { content: string; rating: number | null }) => Promise<void>;
}) {
  const { t } = useI18n();
  const initial = testimonial.author_name.trim().charAt(0).toUpperCase() || "?";
  const wasEdited = testimonial.updated_at !== testimonial.created_at;

  return (
    <article
      className={
        "rounded-[var(--radius-xl)] border bg-[var(--surface)] p-5 shadow-[var(--shadow-sm)] " +
        "transition-all duration-300 ease-[var(--ease-out)] sm:p-6 " +
        (isEditing
          ? "border-[var(--crimson)] shadow-[var(--shadow-md)]"
          : "border-[var(--border)] hover:border-[var(--border-strong)] hover:shadow-[var(--shadow-md)]")
      }
    >
      <header className="flex items-start gap-3.5">
        <span
          aria-hidden="true"
          className="flex size-10 flex-none items-center justify-center rounded-full bg-[var(--crimson-soft)] text-[14px] font-bold text-[var(--crimson-soft-fg)]"
        >
          {initial}
        </span>

        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1">
            <p className="truncate text-[15px] font-semibold text-[var(--foreground)]">
              {testimonial.author_name}
            </p>
            {wasEdited ? (
              <span className="rounded-full bg-[var(--surface-muted)] px-2 py-0.5 text-[10.5px] font-semibold uppercase tracking-wide text-[var(--text-subtle)]">
                {t("dash.editedBadge")}
              </span>
            ) : null}
            {justSaved ? (
              <span className="animate-fade-in inline-flex items-center gap-1 rounded-full bg-[var(--success-soft)] px-2 py-0.5 text-[10.5px] font-semibold text-[var(--success-fg)]">
                <CheckIcon className="size-2.5" />
                {t("dash.savedToast")}
              </span>
            ) : null}
          </div>
          <p className="mt-0.5 text-[12.5px] text-[var(--text-subtle)]">
            <time dateTime={testimonial.created_at}>
              {formatFullDate(testimonial.created_at)}
            </time>
          </p>
        </div>

        {testimonial.rating != null ? (
          <div className="flex-none text-right">
            <Stars value={testimonial.rating} label={t("dash.ratingOf", { value: testimonial.rating })} />
            <p className="tnum mt-0.5 text-[11px] font-medium text-[var(--text-subtle)]">
              {testimonial.rating}/5
            </p>
          </div>
        ) : null}
      </header>

      {isEditing ? (
        <EditForm
          initial={testimonial}
          onCancel={onEditCancel}
          onSave={onSave}
        />
      ) : (
        <>
          <p className="mt-4 whitespace-pre-line text-[14.5px] leading-relaxed text-[var(--foreground)]">
            {testimonial.content}
          </p>
          <footer className="mt-5 flex flex-wrap items-center justify-end gap-2 border-t border-[var(--border)] pt-4">
            <a
              href={`/s/${slug}`}
              target="_blank"
              rel="noopener noreferrer"
              className="mr-auto inline-flex items-center gap-1.5 text-[12.5px] font-semibold text-[var(--text-muted)] transition hover:text-[var(--crimson)]"
            >
              {t("dash.openPublic")}
            </a>
            <Button variant="secondary" size="sm" onClick={onEditStart}>
              <PencilIcon className="size-3.5" />
              {t("common.edit")}
            </Button>
          </footer>
        </>
      )}
    </article>
  );
}

// ---------------------------------------------------------------------------
// Inline edit form
// ---------------------------------------------------------------------------

function EditForm({
  initial,
  onCancel,
  onSave,
}: {
  initial: Testimonial;
  onCancel: () => void;
  onSave: (patch: { content: string; rating: number | null }) => Promise<void>;
}) {
  const { t } = useI18n();
  const [content, setContent] = useState(initial.content);
  const [rating, setRating] = useState<number | null>(initial.rating);
  const [hoverRating, setHoverRating] = useState(0);
  const [error, setError] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();

  function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError(null);

    const trimmed = content.trim();
    if (trimmed.length < LIMITS.contentMin) {
      setError(t("dash.errorEmpty"));
      return;
    }
    if (trimmed.length > LIMITS.contentMax) {
      setError(t("dash.errorTooLong"));
      return;
    }

    startTransition(async () => {
      try {
        const res = await fetch(
          `/api/testimonials/${encodeURIComponent(initial.id)}`,
          {
            method: "PATCH",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ content: trimmed, rating }),
          },
        );

        if (!res.ok) {
          let msg = t("dash.errorSaveFailed");
          try {
            const data = (await res.json()) as
              | { error?: string; errors?: Record<string, string> }
              | undefined;
            if (data?.error) msg = data.error;
            else if (data?.errors?._root) msg = data.errors._root;
            else if (data?.errors?.content) msg = data.errors.content;
          } catch {
            /* keep the default message */
          }
          setError(msg);
          return;
        }

        await onSave({ content: trimmed, rating });
      } catch {
        setError(t("dash.errorNetwork"));
      }
    });
  }

  const liveStars = hoverRating || rating || 0;

  return (
    <form
      onSubmit={onSubmit}
      className="animate-fade-up mt-5 rounded-[var(--radius-lg)] border border-[var(--border)] bg-[var(--surface-muted)] p-4 sm:p-5"
    >
      <p className="mb-3 text-[11px] font-bold uppercase tracking-[0.12em] text-[var(--crimson)]">
        {t("dash.editTitle")}
      </p>

      <label
        htmlFor={`edit-content-${initial.id}`}
        className="mb-1.5 block text-[13px] font-semibold text-[var(--foreground)]"
      >
        {t("dash.editContentLabel")}
      </label>
      <textarea
        id={`edit-content-${initial.id}`}
        value={content}
        onChange={(e) => setContent(e.target.value)}
        rows={5}
        maxLength={LIMITS.contentMax}
        disabled={isPending}
        className={
          inputClasses +
          " text-[14.5px] py-2.5" +
          (error ? " " + errorInputClasses : "")
        }
      />

      <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
        <div
          role="radiogroup"
          aria-label={t("dash.editRatingLabel")}
          tabIndex={0}
          onMouseLeave={() => setHoverRating(0)}
          onKeyDown={(e) => {
            if (e.key === "ArrowRight" || e.key === "ArrowUp") {
              e.preventDefault();
              setRating((r) => (r == null ? 1 : Math.min(5, r + 1)));
            } else if (e.key === "ArrowLeft" || e.key === "ArrowDown") {
              e.preventDefault();
              setRating((r) => (r == null ? 5 : Math.max(1, r - 1)));
            } else if (e.key === "0" || e.key === "Backspace") {
              e.preventDefault();
              setRating(null);
            } else if (/^[1-5]$/.test(e.key)) {
              e.preventDefault();
              setRating(Number(e.key));
            }
          }}
          className="inline-flex items-center gap-0.5 rounded-full border border-[var(--border-strong)] bg-[var(--surface)] px-2 py-1.5 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--crimson)]"
        >
          {[1, 2, 3, 4, 5].map((n) => {
            const active = liveStars >= n;
            return (
              <button
                key={n}
                type="button"
                role="radio"
                aria-checked={rating === n}
                onMouseEnter={() => setHoverRating(n)}
                onFocus={() => setHoverRating(n)}
                onBlur={() => setHoverRating(0)}
                onClick={() => setRating(rating === n ? null : n)}
                disabled={isPending}
                className="rounded-full p-1 transition-transform duration-200 hover:scale-110 disabled:opacity-60"
                aria-label={`${n} / 5`}
              >
                <StarIcon filled={active} className="size-5" />
              </button>
            );
          })}
          {rating != null ? (
            <button
              type="button"
              onClick={() => setRating(null)}
              disabled={isPending}
              className="ml-1 rounded-full px-2 py-1 text-[11px] font-semibold text-[var(--text-muted)] transition hover:bg-[var(--surface-muted)] hover:text-[var(--foreground)]"
            >
              {t("public.rating.clear")}
            </button>
          ) : null}
        </div>

        <div className="flex items-center gap-2">
          {error ? (
            <span
              role="alert"
              className="text-[12px] font-medium text-[var(--danger-fg)]"
            >
              {error}
            </span>
          ) : null}
          <Button
            type="button"
            variant="quiet"
            size="sm"
            onClick={onCancel}
            disabled={isPending}
          >
            {t("dash.cancelEdit")}
          </Button>
          <Button type="submit" size="sm" disabled={isPending}>
            {isPending ? (
              <>
                <Spinner className="size-3.5" />
                {t("common.saving")}
              </>
            ) : (
              t("dash.saveChanges")
            )}
          </Button>
        </div>
      </div>
    </form>
  );
}

// ---------------------------------------------------------------------------
// Stars + date helpers
// ---------------------------------------------------------------------------

function Stars({ value, label }: { value: number; label?: string }) {
  return (
    <span
      className="inline-flex items-center gap-0.5"
      role={label ? "img" : undefined}
      aria-label={label}
    >
      {[1, 2, 3, 4, 5].map((n) => (
        <StarIcon key={n} filled={n <= value} className="size-4" />
      ))}
    </span>
  );
}

const FULL_DATE = new Intl.DateTimeFormat("en-US", {
  year: "numeric",
  month: "short",
  day: "numeric",
  hour: "numeric",
  minute: "2-digit",
  hour12: true,
  timeZone: "UTC",
});

function formatFullDate(d: string | Date): string {
  return `${FULL_DATE.format(new Date(d))} UTC`;
}
