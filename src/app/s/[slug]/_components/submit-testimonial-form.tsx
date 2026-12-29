"use client";

// src/app/s/[slug]/_components/submit-testimonial-form.tsx
//
// The public testimonial submission form.
//
// Posts to POST /api/spaces/[slug]/testimonials with
// { author_name, content, rating } — unchanged from the original
// implementation, so the API contract is untouched.
//
// The redesign focuses on: a warmer, more human layout; a big, obvious
// star rating control that works with a mouse, a keyboard, and touch;
// localized validation; and a success state that makes the customer feel
// good rather than processed.

import { useId, useRef, useState, useTransition } from "react";
import Link from "next/link";
import { useI18n } from "@/lib/i18n/provider";
import { LIMITS } from "@/lib/validate";
import {
  AlertBanner,
  Button,
  ButtonLink,
  Field,
  inputClasses,
  errorInputClasses,
  ArrowRightIcon,
  CheckIcon,
  RefreshIcon,
  Spinner,
  StarIcon,
} from "@/app/_components/ui";

/**
 * Field-keyed error messages. A key with an `undefined` value means "no
 * error" — we delete the key rather than storing `undefined` so the map
 * stays easy to reason about.
 */
type Errors = Record<string, string | undefined>;

type CreateResponse =
  | { id: string; created_at: string }
  | { errors: Errors }
  | { error: string };

const NAME_MAX = LIMITS.authorNameMax;
const CONTENT_MAX = LIMITS.contentMax;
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
  const { t } = useI18n();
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
  const nameRef = useRef<HTMLInputElement>(null);

  // Clear a field error as soon as the user starts fixing that field. Doing
  // it in the change handler keeps the field update and the error reset in
  // the same render.
  function onNameChange(value: string) {
    setAuthorName(value);
    if (errors.author_name) {
      setErrors((prev) =>
        prev.author_name ? { ...prev, author_name: undefined } : prev,
      );
    }
  }

  function onContentChange(value: string) {
    setContent(value);
    if (errors.content) {
      setErrors((prev) =>
        prev.content ? { ...prev, content: undefined } : prev,
      );
    }
  }

  function reset() {
    setAuthorName("");
    setContent("");
    setRating(0);
    setErrors({});
    setTopError(null);
    setSubmitted(null);
    requestAnimationFrame(() => nameRef.current?.focus());
  }

  function validate(): Errors {
    const next: Errors = {};
    const trimmedName = authorName.trim();
    const trimmedContent = content.trim();

    if (trimmedName.length < LIMITS.authorNameMin) {
      next.author_name = t("validation.name.required");
    } else if (trimmedName.length > NAME_MAX) {
      next.author_name = t("validation.name.tooLong", { max: NAME_MAX });
    }

    if (trimmedContent.length < LIMITS.contentMin) {
      next.content = t("validation.content.required");
    } else if (trimmedContent.length > CONTENT_MAX) {
      next.content = t("validation.content.tooLong", { max: CONTENT_MAX });
    }

    if (rating < 0 || rating > 5) {
      next.rating = t("validation.rating.range");
    }

    return next;
  }

  function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setTopError(null);

    const localErrors = validate();
    if (Object.keys(localErrors).length > 0) {
      setErrors(localErrors);
      if (localErrors.author_name) nameRef.current?.focus();
      return;
    }

    setErrors({});

    startTransition(async () => {
      let res: Response;
      try {
        res = await fetch(
          `/api/spaces/${encodeURIComponent(slug)}/testimonials`,
          {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
              author_name: authorName.trim(),
              content: content.trim(),
              rating: rating === 0 ? null : rating,
            }),
          },
        );
      } catch {
        setTopError(t("public.errorNetwork"));
        return;
      }

      let data: CreateResponse;
      try {
        data = (await res.json()) as CreateResponse;
      } catch {
        setTopError(t("public.errorInvalid"));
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
        setTopError(t("public.errorNotFound"));
        return;
      }
      if (res.status === 402) {
        setTopError(t("public.errorPaused"));
        return;
      }
      setTopError(
        ("error" in data && data.error) || t("public.errorGeneric"),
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

  // --- Success state ------------------------------------------------------
  if (submitted) {
    return (
      <div
        className="animate-scale-in rounded-[var(--radius-xl)] border border-[color-mix(in_srgb,var(--success)_30%,var(--border))] bg-[var(--success-soft)] p-7 text-center sm:p-10"
        role="status"
        aria-live="polite"
      >
        <span className="mx-auto flex size-16 items-center justify-center rounded-full bg-[color-mix(in_srgb,var(--success)_15%,transparent)] text-[var(--success-fg)]">
          <CheckIcon className="size-8" />
        </span>
        <h2 className="mt-6 text-balance text-xl font-bold tracking-tight text-[var(--foreground)] sm:text-2xl">
          {t("public.successTitle", { name: submitted.name })}
        </h2>
        <p className="mx-auto mt-3 max-w-md text-pretty text-[14.5px] leading-relaxed text-[var(--text-muted)]">
          {t("public.successBody")}
        </p>

        <div className="mt-8 flex flex-col items-center gap-2.5 sm:flex-row sm:justify-center">
          <Button onClick={reset} size="lg">
            <RefreshIcon className="size-4" />
            {t("public.submitAnother")}
          </Button>
          <ButtonLink href="/" variant="secondary" size="lg">
            {t("common.backToHome")}
          </ButtonLink>
        </div>

        <p className="mt-7 text-[12.5px] text-[var(--text-subtle)]">
          {t("public.ownerHint")}{" "}
          <Link
            href={dashboardHref}
            className="font-semibold text-[var(--crimson)] underline-offset-2 hover:underline"
          >
            {t("public.openDashboard")}
          </Link>
        </p>
      </div>
    );
  }

  // --- Form ---------------------------------------------------------------
  return (
    <form
      ref={formRef}
      onSubmit={onSubmit}
      noValidate
      aria-label={`${t("public.formTitle")} — ${spaceTitle}`}
      className="rounded-[var(--radius-xl)] border border-[var(--border)] bg-[var(--surface)] p-6 shadow-[var(--shadow-md)] sm:p-9"
    >
      <h2 className="text-xl font-bold tracking-tight text-[var(--foreground)]">
        {t("public.formTitle")}
      </h2>
      <p className="mt-1.5 text-[14px] text-[var(--text-muted)]">
        {t("public.formSubtitle")}
      </p>

      {topError ? (
        <AlertBanner tone="danger" className="mt-6">
          {topError}
        </AlertBanner>
      ) : null}

      <div className="mt-7 space-y-6">
        {/* Name */}
        <Field
          id={nameId}
          label={t("public.field.name.label")}
          help={t("public.field.name.help")}
          error={errors.author_name}
          required
        >
          <input
            ref={nameRef}
            id={nameId}
            type="text"
            value={authorName}
            onChange={(e) => onNameChange(e.target.value)}
            placeholder={t("public.field.name.placeholder")}
            maxLength={NAME_MAX}
            disabled={isPending}
            autoComplete="name"
            aria-invalid={Boolean(errors.author_name)}
            aria-describedby={
              errors.author_name ? `${nameId}-error` : `${nameId}-help`
            }
            className={
              inputClasses + (errors.author_name ? " " + errorInputClasses : "")
            }
          />
        </Field>

        {/* Message */}
        <Field
          id={contentId}
          label={t("public.field.content.label")}
          help={t("public.field.content.help")}
          error={errors.content}
          required
        >
          <textarea
            id={contentId}
            value={content}
            onChange={(e) => onContentChange(e.target.value)}
            placeholder={t("public.field.content.placeholder")}
            rows={6}
            maxLength={CONTENT_MAX}
            disabled={isPending}
            aria-invalid={Boolean(errors.content)}
            aria-describedby={
              errors.content ? `${contentId}-error` : `${contentId}-help`
            }
            className={
              inputClasses + (errors.content ? " " + errorInputClasses : "")
            }
          />
        </Field>

        {/* Rating */}
        <div>
          <div className="mb-2 flex flex-wrap items-baseline justify-between gap-x-3 gap-y-1">
            <label
              htmlFor={ratingId}
              className="flex items-center gap-2 text-sm font-semibold text-[var(--foreground)]"
            >
              {t("public.field.rating.label")}
              <span className="rounded-full bg-[var(--surface-muted)] px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wide text-[var(--text-subtle)]">
                {t("common.optional")}
              </span>
            </label>
            <span
              className="tnum text-[12.5px] font-medium text-[var(--text-muted)]"
              aria-live="polite"
            >
              {rating > 0
                ? t("public.rating.of", { value: rating })
                : hoverRating > 0
                  ? t("public.rating.hover", { value: hoverRating })
                  : t("public.rating.none")}
            </span>
          </div>

          <p id={`${ratingId}-help`} className="mb-2.5 text-[12.5px] text-[var(--text-muted)]">
            {t("public.field.rating.help")}
          </p>

          <div
            id={ratingId}
            role="radiogroup"
            aria-label={t("public.rating.label")}
            tabIndex={0}
            onKeyDown={onRatingKey}
            onMouseLeave={() => setHoverRating(0)}
            className="inline-flex items-center gap-1.5 rounded-full border border-[var(--border-strong)] bg-[var(--surface-muted)] px-3 py-2 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--crimson)]"
          >
            {RATING_VALUES.map((value) => {
              const isActive = (hoverRating || rating) >= value;
              return (
                <button
                  key={value}
                  type="button"
                  role="radio"
                  aria-checked={rating === value}
                  aria-label={`${value} / 5`}
                  onMouseEnter={() => setHoverRating(value)}
                  onFocus={() => setHoverRating(value)}
                  onBlur={() => setHoverRating(0)}
                  onClick={() => setRating(value === rating ? 0 : value)}
                  disabled={isPending}
                  className="rounded-full p-1 transition-transform duration-200 ease-[var(--ease-out)] hover:scale-110 disabled:opacity-60"
                >
                  <StarIcon filled={isActive} className="size-7" />
                </button>
              );
            })}
            {rating > 0 ? (
              <button
                type="button"
                onClick={() => setRating(0)}
                disabled={isPending}
                className="ml-1 rounded-full px-2.5 py-1 text-[12px] font-semibold text-[var(--text-muted)] transition hover:bg-[var(--surface)] hover:text-[var(--foreground)] disabled:opacity-60"
              >
                {t("public.rating.clear")}
              </button>
            ) : null}
          </div>

          {errors.rating ? (
            <p className="mt-1.5 text-[12.5px] font-medium text-[var(--danger-fg)]">
              {errors.rating}
            </p>
          ) : null}
        </div>
      </div>

      <div className="mt-8 flex flex-col-reverse gap-2.5 sm:flex-row sm:items-center sm:justify-end">
        <Button type="submit" disabled={isPending} size="lg">
          {isPending ? (
            <>
              <Spinner className="size-4" />
              {t("public.submitting")}
            </>
          ) : (
            <>
              {t("public.submit")}
              <ArrowRightIcon className="size-4" />
            </>
          )}
        </Button>
      </div>

      <p className="mt-4 text-[12px] leading-relaxed text-[var(--text-subtle)]">
        {t("public.consent")}
      </p>
    </form>
  );
}
