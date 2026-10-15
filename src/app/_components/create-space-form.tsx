"use client";

// src/app/_components/create-space-form.tsx
//
// Inline create-space form for the coach home page.
// Client Component because it needs `fetch`, `useState`, `useTransition`,
// and `useRouter` to post to /api/spaces and refresh the server-rendered list.
//
// Step 4.0 polish: uses the new design tokens, clearer focus states,
// polished error/success states, character counters with thresholds,
// and a cleaner collapsed-button treatment.

import { useId, useRef, useState, useTransition } from "react";
import { useRouter } from "next/navigation";

type Errors = Record<string, string>;

type CreateResponse =
  | { slug: string }
  | { errors: Errors }
  | { error: string };

const TITLE_MAX = 200;
const MSG_MAX = 2000;

export function CreateSpaceForm({
  variant,
}: {
  /** "empty" expands by default (no spaces yet); "list" collapses by default. */
  variant: "empty" | "list";
}) {
  const router = useRouter();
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

  function reset() {
    setTitle("");
    setMessage("");
    setErrors({});
    setTopError(null);
    titleRef.current?.focus();
  }

  function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setErrors({});
    setTopError(null);

    startTransition(async () => {
      let res: Response;
      try {
        res = await fetch("/api/spaces", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ title, custom_message: message }),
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

      if (res.status === 201 && "slug" in data) {
        setCreatedSlug(data.slug);
        reset();
        router.refresh();
        return;
      }
      if (res.status === 400 && "errors" in data) {
        setErrors(data.errors);
        return;
      }
      setTopError(
        ("error" in data && data.error) ||
          "Something went wrong. Please try again.",
      );
    });
  }

  // Success state shown after a 201.
  if (createdSlug) {
    return (
      <div
        className="rounded-xl border border-[color-mix(in_srgb,var(--success)_30%,var(--border))] bg-[var(--success-soft)] p-4"
        role="status"
        aria-live="polite"
      >
        <div className="flex items-start gap-3">
          <span className="mt-0.5 flex size-7 flex-none items-center justify-center rounded-full bg-[color-mix(in_srgb,var(--success)_18%,transparent)] text-[var(--success)]">
            <CheckIcon className="size-4" />
          </span>
          <div className="min-w-0 flex-1">
            <p className="text-sm font-semibold text-[var(--foreground)]">
              Space created
            </p>
            <p className="mt-0.5 text-xs text-zinc-600 dark:text-zinc-400">
              Public URL:{" "}
              <code className="rounded bg-[var(--surface)] px-1.5 py-0.5 font-mono text-[0.78rem] text-[var(--foreground)]">
                /s/{createdSlug}
              </code>
            </p>
            <div className="mt-3 flex flex-wrap gap-2">
              <a
                href={`/created/${createdSlug}`}
                className="inline-flex items-center gap-1.5 rounded-lg bg-[var(--success)] px-3 py-1.5 text-xs font-semibold text-white shadow-[var(--shadow-soft)] transition hover:opacity-90"
              >
                Open success page →
              </a>
              <button
                type="button"
                onClick={() => {
                  setCreatedSlug(null);
                  setOpen(true);
                }}
                className="inline-flex items-center rounded-lg border border-[var(--border)] bg-[var(--surface)] px-3 py-1.5 text-xs font-medium text-[var(--foreground)] transition hover:bg-[var(--surface-muted)]"
              >
                Create another
              </button>
            </div>
          </div>
        </div>
      </div>
    );
  }

  // Collapsed button (only when the list is non-empty).
  if (!open) {
    return (
      <button
        type="button"
        onClick={() => setOpen(true)}
        className="inline-flex w-full items-center justify-center gap-2 rounded-xl border border-[var(--border)] bg-[var(--surface)] px-4 py-3 text-sm font-medium text-[var(--foreground)] shadow-[var(--shadow-soft)] transition hover:border-[var(--border-strong)] hover:bg-[var(--surface-muted)]"
      >
        <PlusIcon className="size-4 text-[var(--accent)]" />
        Create new space
      </button>
    );
  }

  return (
    <form
      onSubmit={onSubmit}
      noValidate
      className="rounded-xl border border-[var(--border)] bg-[var(--surface)] p-1"
    >
      <div className="rounded-[0.7rem] border border-[var(--border)] bg-[var(--surface-muted)] p-4">
        <div className="mb-3 flex items-center justify-between gap-3">
          <div>
            <h2 className="text-sm font-semibold text-[var(--foreground)]">
              New testimonial space
            </h2>
            <p className="mt-0.5 text-[11px] text-zinc-500 dark:text-zinc-400">
              Title and prompt. You can edit neither later, so make them count.
            </p>
          </div>
          {variant === "list" && (
            <button
              type="button"
              onClick={() => setOpen(false)}
              className="rounded-md p-1 text-zinc-500 transition hover:bg-[var(--surface)] hover:text-zinc-700 dark:text-zinc-400 dark:hover:text-zinc-200"
              aria-label="Close create form"
            >
              <CloseIcon className="size-4" />
            </button>
          )}
        </div>

        {topError && (
          <div
            role="alert"
            className="mb-3 flex items-start gap-2 rounded-lg border border-[color-mix(in_srgb,var(--danger)_25%,var(--border))] bg-[var(--danger-soft)] p-2.5 text-xs text-[var(--danger)]"
          >
            <AlertIcon className="mt-0.5 size-3.5 flex-none" />
            <span>{topError}</span>
          </div>
        )}

        <div className="space-y-3">
          <Field
            id={titleId}
            label="Title"
            hint={`${title.length}/${TITLE_MAX}`}
            error={errors.title}
          >
            <input
              ref={titleRef}
              id={titleId}
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="e.g. Would you recommend the course?"
              maxLength={TITLE_MAX}
              disabled={isPending}
              aria-invalid={Boolean(errors.title)}
              className="block w-full rounded-lg border border-[var(--border)] bg-[var(--surface)] px-3 py-2 text-sm text-[var(--foreground)] shadow-[var(--shadow-soft)] placeholder:text-zinc-400 transition focus:border-[var(--accent)] focus:outline-none focus:ring-2 focus:ring-[color-mix(in_srgb,var(--accent)_25%,transparent)] disabled:cursor-not-allowed disabled:opacity-60 dark:placeholder:text-zinc-500"
            />
          </Field>

          <Field
            id={msgId}
            label="Custom message"
            hint={`${message.length}/${MSG_MAX}`}
            error={errors.custom_message}
            optional
          >
            <textarea
              id={msgId}
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              placeholder="A short note shown to visitors above the form."
              rows={3}
              maxLength={MSG_MAX}
              disabled={isPending}
              aria-invalid={Boolean(errors.custom_message)}
              className="block w-full rounded-lg border border-[var(--border)] bg-[var(--surface)] px-3 py-2 text-sm text-[var(--foreground)] shadow-[var(--shadow-soft)] placeholder:text-zinc-400 transition focus:border-[var(--accent)] focus:outline-none focus:ring-2 focus:ring-[color-mix(in_srgb,var(--accent)_25%,transparent)] disabled:cursor-not-allowed disabled:opacity-60 dark:placeholder:text-zinc-500"
            />
          </Field>
        </div>

        <div className="mt-4 flex items-center justify-end gap-2">
          {variant === "list" && (
            <button
              type="button"
              onClick={() => setOpen(false)}
              disabled={isPending}
              className="rounded-lg px-3 py-2 text-xs font-medium text-zinc-600 transition hover:text-zinc-900 disabled:opacity-60 dark:text-zinc-400 dark:hover:text-zinc-200"
            >
              Cancel
            </button>
          )}
          <button
            type="submit"
            disabled={isPending}
            className="inline-flex items-center gap-2 rounded-lg bg-[var(--accent)] px-4 py-2 text-sm font-semibold text-white shadow-[var(--shadow-soft)] transition hover:bg-[var(--accent-hover)] focus:outline-none focus:ring-2 focus:ring-[var(--accent)] focus:ring-offset-2 focus:ring-offset-[var(--surface-muted)] disabled:cursor-not-allowed disabled:opacity-60"
          >
            {isPending ? (
              <>
                <SpinnerIcon className="size-3.5 animate-spin" />
                Creating…
              </>
            ) : (
              <>
                Create space
                <ArrowRightIcon className="size-3.5" />
              </>
            )}
          </button>
        </div>
      </div>
    </form>
  );
}

// --- Field wrapper --------------------------------------------------------

function Field({
  id,
  label,
  hint,
  error,
  optional,
  children,
}: {
  id: string;
  label: string;
  hint?: string;
  error?: string;
  optional?: boolean;
  children: React.ReactNode;
}) {
  return (
    <div>
      <div className="mb-1 flex items-baseline justify-between">
        <label
          htmlFor={id}
          className="flex items-center gap-1.5 text-xs font-medium text-zinc-700 dark:text-zinc-300"
        >
          {label}
          {optional && (
            <span className="rounded-full bg-[var(--surface)] px-1.5 py-0.5 text-[10px] font-medium text-zinc-500 dark:text-zinc-400">
              Optional
            </span>
          )}
        </label>
        {!error && hint && (
          <span className="font-mono text-[10px] text-zinc-500 dark:text-zinc-400">
            {hint}
          </span>
        )}
      </div>
      {children}
      {error && (
        <p
          id={`${id}-err`}
          className="mt-1 flex items-center gap-1 text-[11px] text-[var(--danger)]"
        >
          <AlertIcon className="size-3" />
          {error}
        </p>
      )}
    </div>
  );
}

// --- Icons (inline SVG, no deps) -----------------------------------------

function PlusIcon({ className }: { className?: string }) {
  return (
    <svg
      className={className}
      viewBox="0 0 20 20"
      fill="currentColor"
      aria-hidden="true"
    >
      <path
        fillRule="evenodd"
        d="M10 3a1 1 0 0 1 1 1v5h5a1 1 0 1 1 0 2h-5v5a1 1 0 1 1-2 0v-5H4a1 1 0 1 1 0-2h5V4a1 1 0 0 1 1-1Z"
        clipRule="evenodd"
      />
    </svg>
  );
}

function CloseIcon({ className }: { className?: string }) {
  return (
    <svg
      className={className}
      viewBox="0 0 20 20"
      fill="currentColor"
      aria-hidden="true"
    >
      <path
        fillRule="evenodd"
        d="M4.293 4.293a1 1 0 0 1 1.414 0L10 8.586l4.293-4.293a1 1 0 1 1 1.414 1.414L11.414 10l4.293 4.293a1 1 0 0 1-1.414 1.414L10 11.414l-4.293 4.293a1 1 0 0 1-1.414-1.414L8.586 10 4.293 5.707a1 1 0 0 1 0-1.414Z"
        clipRule="evenodd"
      />
    </svg>
  );
}

function CheckIcon({ className }: { className?: string }) {
  return (
    <svg
      className={className}
      viewBox="0 0 20 20"
      fill="currentColor"
      aria-hidden="true"
    >
      <path
        fillRule="evenodd"
        d="M16.704 5.296a1 1 0 0 1 0 1.408l-7.997 8a1 1 0 0 1-1.408 0l-3.999-4a1 1 0 1 1 1.408-1.408L8 12.59l7.296-7.294a1 1 0 0 1 1.408 0Z"
        clipRule="evenodd"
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
