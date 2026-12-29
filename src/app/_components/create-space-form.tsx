"use client";

// src/app/_components/create-space-form.tsx
//
// The space-creation form. Used on the home page (inline) and on the
// dedicated creation panel.
//
// Behaviour is unchanged from the original implementation — it POSTs to
// /api/spaces with { title, custom_message } — but the presentation is
// new: clearer labels, inline help text, live character counters,
// localized validation messages, and proper focus management.
//
// The server remains the source of truth for validation. This component
// validates locally first (so the user gets instant feedback) and then
// renders whatever the server returns, so the two can never disagree.

import { useId, useRef, useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { useI18n } from "@/lib/i18n/provider";
import { LIMITS } from "@/lib/validate";
import {
  AlertBanner,
  Button,
  Field,
  inputClasses,
  errorInputClasses,
  PlusIcon,
  Spinner,
  ArrowRightIcon,
  CheckCircleIcon,
} from "./ui";

/**
 * Field-keyed error messages. A key with an `undefined` value means "no
 * error" — we delete the key rather than storing `undefined` so the map
 * stays easy to reason about.
 */
type Errors = Record<string, string | undefined>;

type CreateResponse =
  | { slug: string }
  | { errors: Errors }
  | { error: string };

const TITLE_MAX = LIMITS.titleMax;
const MSG_MAX = LIMITS.customMessageMax;

export function CreateSpaceForm({
  variant,
}: {
  /** "empty" is expanded by default (no spaces yet); "list" collapses by default. */
  variant: "empty" | "list";
}) {
  const router = useRouter();
  const { t, locale } = useI18n();
  const [open, setOpen] = useState(variant === "empty");
  const [title, setTitle] = useState("");
  const [message, setMessage] = useState("");
  const [errors, setErrors] = useState<Errors>({});
  const [topError, setTopError] = useState<string | null>(null);
  const [createdSlug, setCreatedSlug] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();
  const titleId = useId();
  const msgId = useId();
  const titleRef = useRef<HTMLInputElement>(null);

  // Clear any stale server-side error when the user edits a field. We do
  // this in the change handler rather than in an effect so the field
  // updates in the same render as the keystroke.
  function onTitleChange(value: string) {
    setTitle(value);
    if (errors.title) {
      setErrors((prev) => (prev.title ? { ...prev, title: undefined } : prev));
    }
  }

  function onMessageChange(value: string) {
    setMessage(value);
    if (errors.custom_message) {
      setErrors((prev) =>
        prev.custom_message ? { ...prev, custom_message: undefined } : prev,
      );
    }
  }

  function validate(): Errors {
    const next: Errors = {};
    const trimmedTitle = title.trim();
    const trimmedMessage = message.trim();

    if (trimmedTitle.length < LIMITS.titleMin) {
      next.title = t("validation.title.required");
    } else if (trimmedTitle.length > TITLE_MAX) {
      next.title = t("validation.title.tooLong", { max: TITLE_MAX });
    }

    if (trimmedMessage.length < LIMITS.customMessageMin) {
      next.custom_message = t("validation.message.required");
    } else if (trimmedMessage.length > MSG_MAX) {
      next.custom_message = t("validation.message.tooLong", { max: MSG_MAX });
    }

    return next;
  }

  function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setTopError(null);

    const localErrors = validate();
    if (Object.keys(localErrors).length > 0) {
      setErrors(localErrors);
      // Move focus to the first offending field.
      if (localErrors.title) titleRef.current?.focus();
      return;
    }

    setErrors({});

    startTransition(async () => {
      let res: Response;
      try {
        res = await fetch("/api/spaces", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            title: title.trim(),
            custom_message: message.trim(),
          }),
        });
      } catch {
        setTopError(t("create.errorNetwork"));
        return;
      }

      let data: CreateResponse;
      try {
        data = (await res.json()) as CreateResponse;
      } catch {
        setTopError(t("create.errorInvalid"));
        return;
      }

      if (res.status === 201 && "slug" in data) {
        setCreatedSlug(data.slug);
        setTitle("");
        setMessage("");
        router.refresh();
        return;
      }
      if (res.status === 400 && "errors" in data) {
        setErrors(data.errors);
        return;
      }
      setTopError(
        ("error" in data && data.error) || t("create.errorGeneric"),
      );
    });
  }

  // --- Success state ------------------------------------------------------
  if (createdSlug) {
    return (
      <div
        className="animate-scale-in rounded-[var(--radius-lg)] border border-[color-mix(in_srgb,var(--success)_30%,var(--border))] bg-[var(--success-soft)] p-5"
        role="status"
        aria-live="polite"
      >
        <div className="flex items-start gap-3">
          <span className="mt-0.5 flex size-8 flex-none items-center justify-center rounded-full bg-[color-mix(in_srgb,var(--success)_16%,transparent)] text-[var(--success-fg)]">
            <CheckCircleIcon className="size-5" />
          </span>
          <div className="min-w-0 flex-1">
            <p className="text-[15px] font-semibold text-[var(--foreground)]">
              {t("create.successTitle")}
            </p>
            <p className="mt-1 text-[13.5px] leading-relaxed text-[var(--text-muted)]">
              {t("create.successBody")}
            </p>
            <div className="mt-4 flex flex-wrap gap-2">
              <a
                href={`/created/${createdSlug}`}
                className="inline-flex h-9 items-center gap-1.5 rounded-full bg-[var(--crimson)] px-4 text-[13px] font-semibold text-white shadow-[var(--shadow-sm)] transition hover:bg-[var(--crimson-hover)]"
              >
                {t("create.openSuccess")}
                <ArrowRightIcon className="size-3.5" />
              </a>
              <button
                type="button"
                onClick={() => {
                  setCreatedSlug(null);
                  setOpen(true);
                }}
                className="inline-flex h-9 items-center rounded-full border border-[var(--border-strong)] bg-[var(--surface)] px-4 text-[13px] font-semibold text-[var(--foreground)] transition hover:border-[var(--crimson)] hover:text-[var(--crimson)]"
              >
                {t("create.collapse")}
              </button>
            </div>
          </div>
        </div>
      </div>
    );
  }

  // --- Collapsed trigger --------------------------------------------------
  if (!open) {
    return (
      <button
        type="button"
        onClick={() => setOpen(true)}
        className="inline-flex w-full items-center justify-center gap-2 rounded-full border border-[var(--border-strong)] bg-[var(--surface)] px-5 py-3 text-[14px] font-semibold text-[var(--foreground)] shadow-[var(--shadow-sm)] transition hover:border-[var(--crimson)] hover:text-[var(--crimson)]"
      >
        <PlusIcon className="size-4 text-[var(--crimson)]" />
        {t("create.collapse")}
      </button>
    );
  }

  // --- Form ---------------------------------------------------------------
  return (
    <form onSubmit={onSubmit} noValidate className="animate-fade-up">
      <div className="mb-5 flex items-start justify-between gap-3">
        <div>
          <h2 className="text-[17px] font-semibold tracking-tight text-[var(--foreground)]">
            {t("create.title")}
          </h2>
          <p className="mt-1 text-[13.5px] leading-relaxed text-[var(--text-muted)]">
            {t("create.subtitle")}
          </p>
        </div>
        {variant === "list" ? (
          <button
            type="button"
            onClick={() => setOpen(false)}
            className="-mr-1 -mt-1 rounded-full p-2 text-[var(--text-subtle)] transition hover:bg-[var(--surface-muted)] hover:text-[var(--foreground)]"
            aria-label={t("common.close")}
          >
            <svg
              className="size-4"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              aria-hidden="true"
            >
              <path d="M6 6l12 12M18 6L6 18" />
            </svg>
          </button>
        ) : null}
      </div>

      {topError ? (
        <AlertBanner tone="danger" title={t("create.errorTitle")} className="mb-5">
          {topError}
        </AlertBanner>
      ) : null}

      <div className="space-y-5">
        <Field
          id={titleId}
          label={t("create.field.title.label")}
          help={t("create.field.title.help")}
          hint={t("create.field.title.counter", {
            count: title.length,
            max: TITLE_MAX,
          })}
          error={errors.title}
          required
        >
          <input
            ref={titleRef}
            id={titleId}
            type="text"
            value={title}
            onChange={(e) => onTitleChange(e.target.value)}
            placeholder={t("create.field.title.placeholder")}
            maxLength={TITLE_MAX}
            disabled={isPending}
            aria-invalid={Boolean(errors.title)}
            aria-describedby={
              errors.title ? `${titleId}-error` : `${titleId}-help`
            }
            className={
              inputClasses + (errors.title ? " " + errorInputClasses : "")
            }
          />
        </Field>

        <Field
          id={msgId}
          label={t("create.field.message.label")}
          help={t("create.field.message.help")}
          hint={t("create.field.message.counter", {
            count: message.length,
            max: MSG_MAX,
          })}
          error={errors.custom_message}
          required
        >
          <textarea
            id={msgId}
            value={message}
            onChange={(e) => onMessageChange(e.target.value)}
            placeholder={t("create.field.message.placeholder")}
            rows={4}
            maxLength={MSG_MAX}
            disabled={isPending}
            aria-invalid={Boolean(errors.custom_message)}
            aria-describedby={
              errors.custom_message ? `${msgId}-error` : `${msgId}-help`
            }
            className={
              inputClasses + (errors.custom_message ? " " + errorInputClasses : "")
            }
          />
        </Field>
      </div>

      <div className="mt-6 flex flex-col-reverse gap-2.5 sm:flex-row sm:items-center sm:justify-end">
        {variant === "list" ? (
          <button
            type="button"
            onClick={() => setOpen(false)}
            disabled={isPending}
            className="h-11 rounded-full px-5 text-[14px] font-semibold text-[var(--text-muted)] transition hover:bg-[var(--surface-muted)] hover:text-[var(--foreground)] disabled:opacity-60"
          >
            {t("common.cancel")}
          </button>
        ) : null}
        <Button type="submit" disabled={isPending} size="md">
          {isPending ? (
            <>
              <Spinner className="size-4" />
              {t("create.submitting")}
            </>
          ) : (
            <>
              {t("create.submit")}
              <ArrowRightIcon className="size-4" />
            </>
          )}
        </Button>
      </div>

      {/* Keeps the lang attribute accurate for screen readers inside the form. */}
      <span lang={locale} className="sr-only">
        {locale}
      </span>
    </form>
  );
}
