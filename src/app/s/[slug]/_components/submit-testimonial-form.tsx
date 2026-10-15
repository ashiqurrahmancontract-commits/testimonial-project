"use client";

// src/app/s/[slug]/_components/submit-testimonial-form.tsx
//
// Step 4.3 — Public testimonial submission form (Client Component).
// Posts to POST /api/spaces/[slug]/testimonials.
//
// UX:
//   - Three fields: author_name (required), content (required),
//     rating (optional 1-5, default 0 = "no rating").
//   - 5-star rating widget: keyboard-accessible (ArrowLeft/Right, 1-5 keys),
//     hover preview, clearable back to 0.
//   - Inline field errors with the same Field component pattern as the
//     coach-side create form for consistency.
//   - On 201, swaps to a success state with a "Submit Another Testimonial"
//     button (Q6) and a "Read on dashboard" link (coach-only hint).
//   - Top-level error banner for network/5xx failures.

import { useId, useRef, useState, useTransition } from "react";
import Link from "next/link";

type Errors = Record<string, string>;

type CreateResponse =
  | { id: string; created_at: string }
  | { errors: Errors }
  | { error: string };

const NAME_MAX = 100;
const CONTENT_MAX = 5000;
const RATING_VALUES = [1, 2, 3, 4, 5] as const;

export function SubmitTestimonialForm({
  slug,
  spaceTitle,
  dashboardHref,
}: {
  slug: string;
  spaceTitle: string;
  dashboardHref: string;
}) {
  const [authorName, setAuthorName] = useState("");
  const [content, setContent] = useState("");
  const [rating, setRating] = useState(0); // 0 = no rating selected
  const [hoverRating, setHoverRating] = useState(0);
  const [errors, setErrors] = useState<Errors>({});
  const [topError, setTopError] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();
  const [submitted, setSubmitted] = useState<{ name: string } | null>(null);
  const nameId = useId();
  const contentId = useId();
  const ratingId = useId();
  const formRef = useRef<HTMLFormElement>(null);

  function reset() {
    setAuthorName("");
    setContent("");
    setRating(0);
    setErrors({});
    setTopError(null);
    setSubmitted(null);
    // Focus the first field after the form is back in the DOM.
    requestAnimationFrame(() => {
      const el = formRef.current?.querySelector<HTMLInputElement>(
        "input[type='text']",
      );
      el?.focus();
    });
  }

  function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setErrors({});
    setTopError(null);

    startTransition(async () => {
      let res: Response;
      try {
        res = await fetch(`/api/spaces/${encodeURIComponent(slug)}/testimonials`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            author_name: authorName,
            content,
            rating: rating === 0 ? null : rating,
          }),
        });
      } catch {
        setTopError(
          "Could not reach the server. Check your connection and try again.",
        );
        return;
      }

      let data: CreateResponse;
      try {
        data = (await res.json()) as CreateResponse;
      } catch {
        setTopError("The server returned an invalid response.");
        return;
      }

      if (res.status === 201 && "id" in data) {
        setSubmitted({ name: authorName.trim() });
        return;
      }
      if (res.status === 400 && "errors" in data) {
        setErrors(data.errors);
        return;
      }
      if (res.status === 404) {
        setTopError(
          "This testimonial space no longer exists. The link may be wrong.",
        );
        return;
      }
      setTopError(
        ("error" in data && data.error) ||
          "Something went wrong. Please try again.",
      );
    });
  }

  function onRatingKey(e: React.KeyboardEvent<HTMLDivElement>) {
    if (e.key === "ArrowRight" || e.key === "ArrowUp") {
      e.preventDefault();
      setRating((r) => (r >= 5 ? 1 : r + 1));
    } else if (e.key === "ArrowLeft" || e.key === "ArrowDown") {
      e.preventDefault();
      setRating((r) => (r <= 1 ? 5 : r - 1));
    } else if (e.key === "0" || e.key === "Backspace" || e.key === "Delete") {
      e.preventDefault();
      setRating(0);
    } else if (/^[1-5]$/.test(e.key)) {
      e.preventDefault();
      setRating(Number(e.key));
    }
  }

  // Success state -------------------------------------------------------
  if (submitted) {
    return (
      <div
        className="rounded-2xl border border-[color-mix(in_srgb,var(--success)_30%,var(--border))] bg-[var(--success-soft)] p-6 sm:p-8"
        role="status"
        aria-live="polite"
      >
        <div className="flex items-start gap-4">
          <span className="flex size-12 flex-none items-center justify-center rounded-2xl bg-[color-mix(in_srgb,var(--success)_18%,transparent)] text-[var(--success)]">
            <CheckIcon className="size-6" />
          </span>
          <div className="min-w-0 flex-1">
            <h2 className="text-lg font-semibold text-[var(--foreground)] sm:text-xl">
              Thank you, {submitted.name}.
            </h2>
            <p className="mt-1 text-sm leading-relaxed text-zinc-600 dark:text-zinc-400">
              Your testimonial for{" "}
              <span className="font-semibold text-[var(--foreground)]">
                {spaceTitle}
              </span>{" "}
              has been submitted and added to the coach&apos;s dashboard.
            </p>
            <div className="mt-5 flex flex-wrap gap-2">
              <button
                type="button"
                onClick={reset}
                className="inline-flex items-center gap-2 rounded-lg bg-[var(--accent)] px-4 py-2.5 text-sm font-semibold text-white shadow-[var(--shadow-soft)] transition hover:bg-[var(--accent-hover)] focus:outline-none focus:ring-2 focus:ring-[var(--accent)] focus:ring-offset-2 focus:ring-offset-[var(--success-soft)]"
              >
                <RefreshIcon className="size-4" />
                Submit another testimonial
              </button>
              <Link
                href="/"
                className="inline-flex items-center gap-2 rounded-lg border border-[var(--border)] bg-[var(--surface)] px-4 py-2.5 text-sm font-medium text-[var(--foreground)] transition hover:bg-[var(--surface-muted)]"
              >
                Back to home
              </Link>
            </div>
            <p className="mt-4 text-[11px] text-zinc-500 dark:text-zinc-400">
              Coach?{" "}
              <Link
                href={dashboardHref}
                className="font-medium text-[var(--accent)] underline-offset-2 hover:underline"
              >
                Open the dashboard →
              </Link>
            </p>
          </div>
        </div>
      </div>
    );
  }

  // Form state ----------------------------------------------------------
  return (
    <form
      ref={formRef}
      onSubmit={onSubmit}
      noValidate
      className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-6 shadow-[var(--shadow-elevated)] sm:p-8"
    >
      <h2 className="text-lg font-semibold text-[var(--foreground)]">
        Share your experience
      </h2>
      <p className="mt-1 text-sm text-zinc-600 dark:text-zinc-400">
        Your name and message are required. A star rating is optional.
      </p>

      {topError && (
        <div
          role="alert"
          className="mt-4 flex items-start gap-2 rounded-lg border border-[color-mix(in_srgb,var(--danger)_25%,var(--border))] bg-[var(--danger-soft)] p-3 text-sm text-[var(--danger)]"
        >
          <AlertIcon className="mt-0.5 size-4 flex-none" />
          <span>{topError}</span>
        </div>
      )}

      <div className="mt-6 space-y-5">
        <Field
          id={nameId}
          label="Your name"
          hint={`${authorName.length}/${NAME_MAX}`}
          error={errors.author_name}
        >
          <input
            id={nameId}
            type="text"
            value={authorName}
            onChange={(e) => setAuthorName(e.target.value)}
            placeholder="e.g. Alex Morgan"
            maxLength={NAME_MAX}
            disabled={isPending}
            autoComplete="name"
            aria-invalid={Boolean(errors.author_name)}
            className="block w-full rounded-lg border border-[var(--border)] bg-[var(--surface)] px-3.5 py-2.5 text-sm text-[var(--foreground)] shadow-[var(--shadow-soft)] placeholder:text-zinc-400 transition focus:border-[var(--accent)] focus:outline-none focus:ring-2 focus:ring-[color-mix(in_srgb,var(--accent)_25%,transparent)] disabled:cursor-not-allowed disabled:opacity-60 dark:placeholder:text-zinc-500"
          />
        </Field>

        <Field
          id={contentId}
          label="Your testimonial"
          hint={`${content.length}/${CONTENT_MAX}`}
          error={errors.content}
        >
          <textarea
            id={contentId}
            value={content}
            onChange={(e) => setContent(e.target.value)}
            placeholder="What did you take away from this experience?"
            rows={6}
            maxLength={CONTENT_MAX}
            disabled={isPending}
            aria-invalid={Boolean(errors.content)}
            className="block w-full rounded-lg border border-[var(--border)] bg-[var(--surface)] px-3.5 py-2.5 text-sm leading-relaxed text-[var(--foreground)] shadow-[var(--shadow-soft)] placeholder:text-zinc-400 transition focus:border-[var(--accent)] focus:outline-none focus:ring-2 focus:ring-[color-mix(in_srgb,var(--accent)_25%,transparent)] disabled:cursor-not-allowed disabled:opacity-60 dark:placeholder:text-zinc-500"
          />
        </Field>

        <div>
          <div className="mb-1.5 flex items-baseline justify-between">
            <label
              htmlFor={ratingId}
              className="flex items-center gap-1.5 text-sm font-medium text-zinc-800 dark:text-zinc-200"
            >
              Rating
              <span className="rounded-full bg-[var(--surface-muted)] px-1.5 py-0.5 text-[10px] font-medium text-zinc-500 dark:text-zinc-400">
                Optional
              </span>
            </label>
            <span
              className="font-mono text-[11px] text-zinc-500 dark:text-zinc-400"
              aria-live="polite"
            >
              {rating > 0
                ? `${rating} of 5`
                : hoverRating > 0
                  ? `Hover ${hoverRating} of 5`
                  : "No rating"}
            </span>
          </div>
          <div
            id={ratingId}
            role="radiogroup"
            aria-label="Star rating, 1 to 5"
            tabIndex={0}
            onKeyDown={onRatingKey}
            onMouseLeave={() => setHoverRating(0)}
            className="inline-flex items-center gap-1 rounded-lg border border-[var(--border)] bg-[var(--surface-muted)] px-2 py-1.5 focus:outline-none focus:ring-2 focus:ring-[var(--accent)] focus:ring-offset-2"
          >
            {RATING_VALUES.map((value) => {
              const isActive = (hoverRating || rating) >= value;
              return (
                <button
                  key={value}
                  type="button"
                  role="radio"
                  aria-checked={rating === value}
                  aria-label={`${value} ${value === 1 ? "star" : "stars"}`}
                  onMouseEnter={() => setHoverRating(value)}
                  onFocus={() => setHoverRating(value)}
                  onBlur={() => setHoverRating(0)}
                  onClick={() => setRating(value === rating ? 0 : value)}
                  disabled={isPending}
                  className="rounded-md p-1 transition hover:scale-110 disabled:opacity-60"
                >
                  <StarIcon
                    filled={isActive}
                    className="size-6"
                  />
                </button>
              );
            })}
            {rating > 0 && (
              <button
                type="button"
                onClick={() => setRating(0)}
                disabled={isPending}
                className="ml-1 rounded-md px-1.5 py-1 text-[11px] font-medium text-zinc-500 transition hover:bg-[var(--surface)] hover:text-zinc-700 disabled:opacity-60 dark:text-zinc-400"
                aria-label="Clear rating"
              >
                Clear
              </button>
            )}
          </div>
          {errors.rating && (
            <p className="mt-1.5 flex items-center gap-1 text-[11px] text-[var(--danger)]">
              <AlertIcon className="size-3" />
              {errors.rating}
            </p>
          )}
        </div>
      </div>

      <div className="mt-7 flex flex-col-reverse items-stretch gap-2 sm:flex-row sm:items-center sm:justify-end">
        <button
          type="submit"
          disabled={isPending}
          className="inline-flex items-center justify-center gap-2 rounded-lg bg-[var(--accent)] px-5 py-2.5 text-sm font-semibold text-white shadow-[var(--shadow-soft)] transition hover:bg-[var(--accent-hover)] focus:outline-none focus:ring-2 focus:ring-[var(--accent)] focus:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-60"
        >
          {isPending ? (
            <>
              <SpinnerIcon className="size-4 animate-spin" />
              Submitting…
            </>
          ) : (
            <>
              Submit testimonial
              <ArrowRightIcon className="size-4" />
            </>
          )}
        </button>
      </div>

      <p className="mt-3 text-[11px] text-zinc-500 dark:text-zinc-400">
        By submitting, you allow the coach to read this testimonial on their
        private dashboard. There is no public list of testimonials in v1.
      </p>
    </form>
  );
}

// --- Field wrapper --------------------------------------------------------

function Field({
  id,
  label,
  hint,
  error,
  children,
}: {
  id: string;
  label: string;
  hint?: string;
  error?: string;
  children: React.ReactNode;
}) {
  return (
    <div>
      <div className="mb-1.5 flex items-baseline justify-between">
        <label
          htmlFor={id}
          className="text-sm font-medium text-zinc-800 dark:text-zinc-200"
        >
          {label}
        </label>
        {!error && hint && (
          <span className="font-mono text-[11px] text-zinc-500 dark:text-zinc-400">
            {hint}
          </span>
        )}
      </div>
      {children}
      {error && (
        <p className="mt-1.5 flex items-center gap-1 text-[11px] text-[var(--danger)]">
          <AlertIcon className="size-3" />
          {error}
        </p>
      )}
    </div>
  );
}

// --- Icons (inline SVG, no deps) -----------------------------------------

function CheckIcon({ className }: { className?: string }) {
  return (
    <svg
      className={className}
      viewBox="0 0 24 24"
      fill="none"
      aria-hidden="true"
    >
      <path
        d="M4.5 12.75l5.25 5.25L19.5 6"
        stroke="currentColor"
        strokeWidth="2.25"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

function AlertIcon({ className }: { className?: string }) {
  return (
    <svg
      className={className}
      viewBox="0 0 20 20"
      fill="currentColor"
      aria-hidden="true"
    >
      <path
        fillRule="evenodd"
        d="M18 10a8 8 0 1 1-16 0 8 8 0 0 1 16 0Zm-7 4a1 1 0 1 1-2 0 1 1 0 0 1 2 0Zm-1-9a1 1 0 0 0-1 1v4a1 1 0 1 0 2 0V6a1 1 0 0 0-1-1Z"
        clipRule="evenodd"
      />
    </svg>
  );
}

function StarIcon({
  filled,
  className,
}: {
  filled: boolean;
  className?: string;
}) {
  return (
    <svg
      className={className}
      viewBox="0 0 24 24"
      fill={filled ? "currentColor" : "none"}
      stroke="currentColor"
      strokeWidth="1.6"
      strokeLinejoin="round"
      aria-hidden="true"
      style={{ color: filled ? "var(--star)" : "var(--star-muted)" }}
    >
      <path d="M12 2.5l2.95 6.36 6.55.65-4.92 4.69 1.42 6.8L12 17.6l-6 3.4 1.42-6.8L2.5 9.51l6.55-.65L12 2.5z" />
    </svg>
  );
}

function RefreshIcon({ className }: { className?: string }) {
  return (
    <svg
      className={className}
      viewBox="0 0 20 20"
      fill="currentColor"
      aria-hidden="true"
    >
      <path
        fillRule="evenodd"
        d="M15.312 5.97a.75.75 0 0 1 0 1.06l-2.5 2.5a.75.75 0 0 1-1.06 0l-2.5-2.5a.75.75 0 1 1 1.06-1.06l1.22 1.22A5.5 5.5 0 0 0 5.5 13h-1a.5.5 0 0 0 0 1H6a.5.5 0 0 0 .5-.5V12a.5.5 0 0 0-1 0v.04A4.5 4.5 0 0 1 12.7 7.9l-1.39 1.39a.75.75 0 1 0 1.06 1.06l2.94-2.94a.75.75 0 0 1 0-1.06Z"
        clipRule="evenodd"
      />
    </svg>
  );
}

function ArrowRightIcon({ className }: { className?: string }) {
  return (
    <svg
      className={className}
      viewBox="0 0 20 20"
      fill="currentColor"
      aria-hidden="true"
    >
      <path
        fillRule="evenodd"
        d="M3 10a.75.75 0 0 1 .75-.75h10.638L10.23 5.29a.75.75 0 1 1 1.04-1.08l5.5 5.25a.75.75 0 0 1 0 1.08l-5.5 5.25a.75.75 0 1 1-1.04-1.08l4.158-3.96H3.75A.75.75 0 0 1 3 10Z"
        clipRule="evenodd"
      />
    </svg>
  );
}

function SpinnerIcon({ className }: { className?: string }) {
  return (
    <svg
      className={className}
      viewBox="0 0 24 24"
      fill="none"
      aria-hidden="true"
    >
      <circle
        cx="12"
        cy="12"
        r="10"
        stroke="currentColor"
        strokeOpacity="0.25"
        strokeWidth="3"
      />
      <path
        d="M22 12a10 10 0 0 1-10 10"
        stroke="currentColor"
        strokeWidth="3"
        strokeLinecap="round"
      />
    </svg>
  );
}
