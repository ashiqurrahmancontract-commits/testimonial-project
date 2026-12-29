// src/app/_components/ui.tsx
//
// Shared UI primitives for the Testimonial Spaces design system.
//
// Everything visual in the app is built from these. They encode the
// "Elegant Crimson on Warm Cream" identity so that a page can be built
// without re-deciding spacing, radii, or focus behaviour.
//
// All colour references go through the CSS variables defined in
// src/app/globals.css — never hard-coded hex values.

import Link from "next/link";
import type { ComponentProps, ReactNode } from "react";
import type { TranslationKey } from "@/lib/i18n/dictionary";

export type { TranslationKey };

// ---------------------------------------------------------------------------
// Button
// ---------------------------------------------------------------------------

type ButtonVariant = "primary" | "secondary" | "ghost" | "danger" | "quiet";
type ButtonSize = "sm" | "md" | "lg";

const BUTTON_BASE =
  "inline-flex items-center justify-center gap-2 rounded-full font-semibold " +
  "transition-[background-color,border-color,color,box-shadow,transform] duration-200 " +
  "ease-[var(--ease-out)] disabled:cursor-not-allowed disabled:opacity-55 " +
  "active:translate-y-px whitespace-nowrap";

const BUTTON_VARIANTS: Record<ButtonVariant, string> = {
  primary:
    "bg-[var(--crimson)] text-white shadow-[var(--shadow-sm)] " +
    "hover:bg-[var(--crimson-hover)] hover:shadow-[var(--shadow-md)]",
  secondary:
    "border border-[var(--border-strong)] bg-[var(--surface)] text-[var(--foreground)] " +
    "shadow-[var(--shadow-xs)] hover:border-[var(--crimson)] hover:text-[var(--crimson)]",
  ghost:
    "text-[var(--crimson)] hover:bg-[var(--crimson-soft)]",
  danger:
    "bg-[var(--danger)] text-white shadow-[var(--shadow-sm)] hover:brightness-110",
  quiet:
    "text-[var(--text-muted)] hover:bg-[var(--surface-muted)] hover:text-[var(--foreground)]",
};

const BUTTON_SIZES: Record<ButtonSize, string> = {
  sm: "h-9 px-4 text-[13px]",
  md: "h-11 px-5 text-sm",
  lg: "h-12 px-7 text-[15px]",
};

function buttonClasses(
  variant: ButtonVariant = "primary",
  size: ButtonSize = "md",
  full?: boolean,
): string {
  return [
    BUTTON_BASE,
    BUTTON_VARIANTS[variant],
    BUTTON_SIZES[size],
    full ? "w-full" : "",
  ]
    .filter(Boolean)
    .join(" ");
}

export function Button({
  variant = "primary",
  size = "md",
  full,
  className = "",
  children,
  ...props
}: ComponentProps<"button"> & {
  variant?: ButtonVariant;
  size?: ButtonSize;
  full?: boolean;
}) {
  return (
    <button
      className={buttonClasses(variant, size, full) + " " + className}
      {...props}
    >
      {children}
    </button>
  );
}

export function ButtonLink({
  variant = "primary",
  size = "md",
  full,
  className = "",
  children,
  ...props
}: ComponentProps<typeof Link> & {
  variant?: ButtonVariant;
  size?: ButtonSize;
  full?: boolean;
}) {
  return (
    <Link
      className={buttonClasses(variant, size, full) + " " + className}
      {...props}
    >
      {children}
    </Link>
  );
}

/** Plain anchor styled as a button (used for external links / new tabs). */
export function ButtonAnchor({
  variant = "primary",
  size = "md",
  full,
  className = "",
  children,
  ...props
}: ComponentProps<"a"> & {
  variant?: ButtonVariant;
  size?: ButtonSize;
  full?: boolean;
}) {
  return (
    <a
      className={buttonClasses(variant, size, full) + " " + className}
      {...props}
    >
      {children}
    </a>
  );
}

// ---------------------------------------------------------------------------
// Surfaces
// ---------------------------------------------------------------------------

export function Card({
  className = "",
  children,
  ...props
}: ComponentProps<"div">) {
  return (
    <div
      className={
        "rounded-[var(--radius-xl)] border border-[var(--border)] bg-[var(--surface)] " +
        "shadow-[var(--shadow-sm)] " +
        className
      }
      {...props}
    >
      {children}
    </div>
  );
}

export function SectionHeading({
  eyebrow,
  title,
  description,
  align = "center",
  className = "",
}: {
  eyebrow?: string;
  title: string;
  description?: string;
  align?: "center" | "left";
  className?: string;
}) {
  const centered = align === "center";
  return (
    <div
      className={
        (centered ? "mx-auto max-w-2xl text-center " : "max-w-2xl ") + className
      }
    >
      {eyebrow ? (
        <p className="mb-3 text-xs font-semibold uppercase tracking-[0.14em] text-[var(--crimson)]">
          {eyebrow}
        </p>
      ) : null}
      <h2 className="text-balance text-2xl font-semibold tracking-tight text-[var(--foreground)] sm:text-3xl lg:text-[2.15rem] lg:leading-[1.2]">
        {title}
      </h2>
      {description ? (
        <p className="mt-3 text-pretty text-[15px] leading-relaxed text-[var(--text-muted)] sm:text-base">
          {description}
        </p>
      ) : null}
    </div>
  );
}

// ---------------------------------------------------------------------------
// Badges & pills
// ---------------------------------------------------------------------------

type BadgeTone = "neutral" | "crimson" | "success" | "warning" | "info";

const BADGE_TONES: Record<BadgeTone, string> = {
  neutral:
    "border-[var(--border)] bg-[var(--surface-muted)] text-[var(--text-muted)]",
  crimson:
    "border-transparent bg-[var(--crimson-soft)] text-[var(--crimson-soft-fg)]",
  success:
    "border-transparent bg-[var(--success-soft)] text-[var(--success-fg)]",
  warning:
    "border-transparent bg-[var(--warning-soft)] text-[var(--warning-fg)]",
  info: "border-transparent bg-[var(--info-soft)] text-[var(--info)]",
};

export function Badge({
  tone = "neutral",
  className = "",
  children,
}: {
  tone?: BadgeTone;
  className?: string;
  children: ReactNode;
}) {
  return (
    <span
      className={
        "inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 " +
        "text-[11px] font-semibold " +
        BADGE_TONES[tone] +
        " " +
        className
      }
    >
      {children}
    </span>
  );
}

/** The small "live / free" pill used in headers and on the public page. */
export function DotPill({
  children,
  tone = "success",
  className = "",
}: {
  children: ReactNode;
  tone?: "success" | "crimson" | "neutral";
  className?: string;
}) {
  const dot = {
    success: "bg-[var(--success)]",
    crimson: "bg-[var(--crimson)]",
    neutral: "bg-[var(--text-subtle)]",
  }[tone];
  return (
    <span
      className={
        "inline-flex items-center gap-2 rounded-full border border-[var(--border)] " +
        "bg-[var(--surface)] px-3 py-1 text-[11px] font-semibold text-[var(--text-muted)] " +
        "shadow-[var(--shadow-xs)] " +
        className
      }
    >
      <span className={"size-1.5 rounded-full " + dot} aria-hidden="true" />
      {children}
    </span>
  );
}

// ---------------------------------------------------------------------------
// Forms
// ---------------------------------------------------------------------------

export function Field({
  id,
  label,
  help,
  hint,
  error,
  optional,
  required,
  children,
}: {
  id: string;
  label: string;
  help?: string;
  hint?: string;
  error?: string;
  optional?: boolean;
  required?: boolean;
  children: ReactNode;
}) {
  return (
    <div>
      <div className="mb-1.5 flex flex-wrap items-baseline justify-between gap-x-3 gap-y-1">
        <label
          htmlFor={id}
          className="flex items-center gap-2 text-sm font-semibold text-[var(--foreground)]"
        >
          {label}
          {optional ? (
            <span className="rounded-full bg-[var(--surface-muted)] px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wide text-[var(--text-subtle)]">
              {optional}
            </span>
          ) : null}
          {required ? (
            <span className="text-[var(--crimson)]" aria-hidden="true">
              *
            </span>
          ) : null}
        </label>
        {hint && !error ? (
          <span className="tnum text-[11px] font-medium text-[var(--text-subtle)]">
            {hint}
          </span>
        ) : null}
      </div>
      {children}
      {error ? (
        <p
          id={`${id}-error`}
          role="alert"
          className="mt-1.5 flex items-start gap-1.5 text-[12.5px] font-medium text-[var(--danger-fg)]"
        >
          <AlertIcon className="mt-px size-3.5 flex-none" />
          {error}
        </p>
      ) : help ? (
        <p id={`${id}-help`} className="mt-1.5 text-[12.5px] text-[var(--text-muted)]">
          {help}
        </p>
      ) : null}
    </div>
  );
}

export const inputClasses =
  "block w-full rounded-[var(--radius-md)] border border-[var(--border-strong)] " +
  "bg-[var(--surface)] px-4 py-3 text-[15px] leading-relaxed text-[var(--foreground)] " +
  "shadow-[var(--shadow-xs)] placeholder:text-[var(--text-subtle)] " +
  "transition-[border-color,box-shadow] duration-200 ease-[var(--ease-out)] " +
  "hover:border-[var(--border-strong)] " +
  "focus:border-[var(--crimson)] focus:outline-none " +
  "focus:shadow-[0_0_0_3px_var(--crimson-ring)] " +
  "disabled:cursor-not-allowed disabled:bg-[var(--surface-muted)] disabled:opacity-70";

export const errorInputClasses =
  "border-[var(--danger)] focus:border-[var(--danger)] " +
  "focus:shadow-[0_0_0_3px_rgb(163_35_31_/_0.22)]";

/** Alert banner used for form-level (non-field) errors. */
export function AlertBanner({
  tone = "danger",
  title,
  children,
  className = "",
}: {
  tone?: "danger" | "warning" | "success" | "info";
  title?: string;
  children?: ReactNode;
  className?: string;
}) {
  const tones = {
    danger:
      "border-[color-mix(in_srgb,var(--danger)_32%,var(--border))] bg-[var(--danger-soft)] text-[var(--danger-fg)]",
    warning:
      "border-[color-mix(in_srgb,var(--warning)_32%,var(--border))] bg-[var(--warning-soft)] text-[var(--warning-fg)]",
    success:
      "border-[color-mix(in_srgb,var(--success)_32%,var(--border))] bg-[var(--success-soft)] text-[var(--success-fg)]",
    info: "border-[var(--border)] bg-[var(--info-soft)] text-[var(--info)]",
  }[tone];

  const Icon =
    tone === "success"
      ? CheckCircleIcon
      : tone === "warning" || tone === "info"
        ? InfoCircleIcon
        : AlertIcon;

  return (
    <div
      role={tone === "danger" ? "alert" : "status"}
      className={
        "flex items-start gap-3 rounded-[var(--radius-lg)] border p-4 " +
        tones +
        " " +
        className
      }
    >
      <Icon className="mt-0.5 size-5 flex-none" />
      <div className="min-w-0 flex-1 text-sm">
        {title ? <p className="font-semibold">{title}</p> : null}
        {children ? (
          <div className={title ? "mt-1 leading-relaxed" : "leading-relaxed"}>
            {children}
          </div>
        ) : null}
      </div>
    </div>
  );
}

// ---------------------------------------------------------------------------
// Empty / loading states
// ---------------------------------------------------------------------------

export function EmptyState({
  icon,
  title,
  description,
  actions,
  className = "",
}: {
  icon?: ReactNode;
  title: string;
  description?: string;
  actions?: ReactNode;
  className?: string;
}) {
  return (
    <div
      className={
        "rounded-[var(--radius-xl)] border border-dashed border-[var(--border-strong)] " +
        "bg-[var(--surface)] px-6 py-12 text-center sm:px-10 sm:py-16 " +
        className
      }
    >
      {icon ? (
        <div className="mx-auto mb-5 flex size-14 items-center justify-center rounded-2xl bg-[var(--crimson-soft)] text-[var(--crimson)]">
          {icon}
        </div>
      ) : null}
      <h3 className="text-lg font-semibold text-[var(--foreground)]">{title}</h3>
      {description ? (
        <p className="mx-auto mt-2 max-w-md text-[14.5px] leading-relaxed text-[var(--text-muted)]">
          {description}
        </p>
      ) : null}
      {actions ? (
        <div className="mt-7 flex flex-col items-stretch justify-center gap-2.5 sm:flex-row sm:items-center">
          {actions}
        </div>
      ) : null}
    </div>
  );
}

export function Spinner({ className = "" }: { className?: string }) {
  return (
    <svg
      className={"animate-spin-slow " + className}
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

/** Skeleton block used while data loads. */
export function Skeleton({ className = "" }: { className?: string }) {
  return <div className={"skeleton rounded-[var(--radius-md)] " + className} />;
}

// ---------------------------------------------------------------------------
// Stars
// ---------------------------------------------------------------------------

export function StarIcon({
  filled,
  className = "",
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

export function Stars({
  value,
  className = "",
  size = "size-4",
  label,
}: {
  value: number;
  className?: string;
  size?: string;
  label?: string;
}) {
  return (
    <span
      className={"inline-flex items-center gap-0.5 " + className}
      aria-label={label}
      role={label ? "img" : undefined}
    >
      {[1, 2, 3, 4, 5].map((n) => (
        <StarIcon key={n} filled={n <= value} className={size} />
      ))}
    </span>
  );
}

// ---------------------------------------------------------------------------
// Icons — inline SVG so the app carries no icon dependency.
// ---------------------------------------------------------------------------

export function LogoMark({ className = "" }: { className?: string }) {
  return (
    <svg
      className={className}
      viewBox="0 0 32 32"
      fill="none"
      aria-hidden="true"
    >
      <rect
        x="2.75"
        y="3.75"
        width="26.5"
        height="24.5"
        rx="6"
        fill="currentColor"
        opacity="0.1"
      />
      <rect
        x="2.75"
        y="3.75"
        width="26.5"
        height="24.5"
        rx="6"
        stroke="currentColor"
        strokeWidth="1.8"
      />
      <path
        d="M9 12.5h8.5M9 16.5h12M9 20.5h6.5"
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinecap="round"
      />
      <path
        d="M21.5 8.5l1.7 1.7a2.2 2.2 0 0 1 0 3.1l-1.7 1.7"
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinecap="round"
        strokeLinejoin="round"
        opacity="0.65"
      />
    </svg>
  );
}

export function AlertIcon({ className = "" }: { className?: string }) {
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

export function InfoIcon({ className = "" }: { className?: string }) {
  return (
    <svg
      className={className}
      viewBox="0 0 20 20"
      fill="currentColor"
      aria-hidden="true"
    >
      <path
        fillRule="evenodd"
        d="M18 10a8 8 0 1 1-16 0 8 8 0 0 1 16 0Zm-7-4a1 1 0 1 1-2 0 1 1 0 0 1 2 0Zm-1 9a1 1 0 0 1-1-1v-4a1 1 0 1 1 2 0v4a1 1 0 0 1-1 1Z"
        clipRule="evenodd"
      />
    </svg>
  );
}

export function CheckCircleIcon({ className = "" }: { className?: string }) {  return (
    <svg
      className={className}
      viewBox="0 0 20 20"
      fill="currentColor"
      aria-hidden="true"
    >
      <path
        fillRule="evenodd"
        d="M10 18a8 8 0 1 0 0-16 8 8 0 0 0 0 16Zm3.857-6.618a1 1 0 0 0-1.214-1.5l-3.236 3.236L7.143 10.65a1 1 0 1 0-1.414 1.414l2.857 2.857a1 1 0 0 0 1.414 0l3.857-3.857a1 1 0 0 0 0-1.372Z"
        clipRule="evenodd"
      />
    </svg>
  );
}

export function InfoCircleIcon({ className = "" }: { className?: string }) {
  return (
    <svg
      className={className}
      viewBox="0 0 20 20"
      fill="currentColor"
      aria-hidden="true"
    >
      <path
        fillRule="evenodd"
        d="M18 10a8 8 0 1 1-16 0 8 8 0 0 1 16 0Zm-7-4a1 1 0 1 1-2 0 1 1 0 0 1 2 0Zm-1 9a1 1 0 0 1-1-1v-4a1 1 0 1 1 2 0v4a1 1 0 0 1-1 1Z"
        clipRule="evenodd"
      />
    </svg>
  );
}

export function ArrowRightIcon({ className = "" }: { className?: string }) {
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

export function CheckIcon({ className = "" }: { className?: string }) {
  return (
    <svg
      className={className}
      viewBox="0 0 20 20"
      fill="none"
      stroke="currentColor"
      strokeWidth="2.2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d="M4.5 10.5l3.5 3.5 7.5-8" />
    </svg>
  );
}

export function ExternalIcon({ className = "" }: { className?: string }) {
  return (
    <svg
      className={className}
      viewBox="0 0 20 20"
      fill="currentColor"
      aria-hidden="true"
    >
      <path
        fillRule="evenodd"
        d="M4.25 5.5a.75.75 0 0 0-.75.75v8.5c0 .414.336.75.75.75h8.5a.75.75 0 0 0 .75-.75v-4a1 1 0 1 1 2 0v4A2.75 2.75 0 0 1 12.75 17h-8.5A2.75 2.75 0 0 1 1.5 14.25v-8.5A2.75 2.75 0 0 1 4.25 3h4a1 1 0 1 1 0 2h-4Zm5.97-3.03a.75.75 0 0 1 .75-.75h5.5a.75.75 0 0 1 .75.75v5.5a.75.75 0 0 1-1.5 0V4.56l-5.97 5.97a.75.75 0 1 1-1.06-1.06l5.97-5.97h-3.69a.75.75 0 0 1-.75-.75Z"
        clipRule="evenodd"
      />
    </svg>
  );
}

export function PlusIcon({ className = "" }: { className?: string }) {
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

export function CopyIcon({ className = "" }: { className?: string }) {
  return (
    <svg
      className={className}
      viewBox="0 0 20 20"
      fill="currentColor"
      aria-hidden="true"
    >
      <path d="M7 3a2 2 0 0 0-2 2v1H4a2 2 0 0 0-2 2v8a2 2 0 0 0 2 2h7a2 2 0 0 0 2-2v-1h1a2 2 0 0 0 2-2V5a2 2 0 0 0-2-2H7Zm0 2h7v8h-1V8a2 2 0 0 0-2-2H7V5Zm-3 3h7v8H4V8Z" />
    </svg>
  );
}

export function PencilIcon({ className = "" }: { className?: string }) {
  return (
    <svg
      className={className}
      viewBox="0 0 20 20"
      fill="currentColor"
      aria-hidden="true"
    >
      <path d="M2.695 14.763l-1.262 3.155a.5.5 0 0 0 .65.65l3.155-1.262a4 4 0 0 0 1.343-.886L17.5 5.5a2.121 2.121 0 0 0-3-3L3.818 13.182a4 4 0 0 0-.885 1.343Z" />
    </svg>
  );
}

export function LinkIcon({ className = "" }: { className?: string }) {
  return (
    <svg
      className={className}
      viewBox="0 0 20 20"
      fill="currentColor"
      aria-hidden="true"
    >
      <path
        fillRule="evenodd"
        d="M12.586 4.586a2 2 0 0 1 2.828 0l2.121 2.121a2 2 0 0 1 0 2.828l-1.414 1.414a1 1 0 0 1-1.414-1.414l1.414-1.414-2.121-2.121-1.414 1.414a1 1 0 0 1-1.414-1.414l1.414-1.414ZM9.121 8.707a3 3 0 0 1 4.243 0l1.414 1.414a3 3 0 0 1 0 4.243l-3.535 3.535a3 3 0 0 1-4.243 0L5.586 16.485a3 3 0 0 1 0-4.243l1.414-1.414a1 1 0 0 1 1.414 1.414L7 13.657l2.121 2.121 3.535-3.535a1 1 0 0 0 0-1.414l-1.414-1.414a1 1 0 0 0-1.414 0L8.414 10.828a1 1 0 0 1-1.414-1.414l2.121-2.121Z"
        clipRule="evenodd"
      />
    </svg>
  );
}

export function HomeIcon({ className = "" }: { className?: string }) {
  return (
    <svg
      className={className}
      viewBox="0 0 20 20"
      fill="currentColor"
      aria-hidden="true"
    >
      <path
        fillRule="evenodd"
        d="M9.293 2.293a1 1 0 0 1 1.414 0l7 7A1 1 0 0 1 17 11h-1v6a1 1 0 0 1-1 1h-3a1 1 0 0 1-1-1v-3h-2v3a1 1 0 0 1-1 1H6a1 1 0 0 1-1-1v-6H4a1 1 0 0 1-.707-1.707l7-7Z"
        clipRule="evenodd"
      />
    </svg>
  );
}

export function InboxIcon({ className = "" }: { className?: string }) {
  return (
    <svg
      className={className}
      viewBox="0 0 20 20"
      fill="currentColor"
      aria-hidden="true"
    >
      <path
        fillRule="evenodd"
        d="M3.75 4.5A2.25 2.25 0 0 1 6 2.25h8a2.25 2.25 0 0 1 2.25 2.25v4.5a.75.75 0 0 1-1.5 0v-4.5a.75.75 0 0 0-.75-.75H6a.75.75 0 0 0-.75.75v8.5c0 .414.336.75.75.75h1.5a.75.75 0 0 0 .75-.75v-.5a1 1 0 0 1 2 0v.5A2.25 2.25 0 0 1 8.25 17H6a2.25 2.25 0 0 1-2.25-2.25v-8.5Zm12.97 1.97a.75.75 0 0 1 1.06 0l1.94 1.94a1.75 1.75 0 0 1 .512 1.236v3.86a1.75 1.75 0 0 1-.512 1.236l-1.94 1.94a.75.75 0 1 1-1.06-1.06l1.392-1.394H13.5a.75.75 0 0 0 0-1.5h-1.5a.75.75 0 0 0 0-1.5h4.622l-1.392-1.394a.75.75 0 0 1 0-1.06Z"
        clipRule="evenodd"
      />
    </svg>
  );
}

export function ChartIcon({ className = "" }: { className?: string }) {
  return (
    <svg
      className={className}
      viewBox="0 0 20 20"
      fill="currentColor"
      aria-hidden="true"
    >
      <path
        fillRule="evenodd"
        d="M3 3.75A.75.75 0 0 1 3.75 3h1.5a.75.75 0 0 1 .75.75v12.5a.75.75 0 0 1-.75.75h-1.5A.75.75 0 0 1 3 16.25V3.75Zm5 4a.75.75 0 0 1 .75-.75h1.5a.75.75 0 0 1 .75.75v8.5a.75.75 0 0 1-.75.75h-1.5A.75.75 0 0 1 8 16.25v-8.5Zm5-2.5a.75.75 0 0 1 .75-.75h1.5a.75.75 0 0 1 .75.75v11a.75.75 0 0 1-.75.75h-1.5a.75.75 0 0 1-.75-.75v-11Z"
        clipRule="evenodd"
      />
    </svg>
  );
}

export function UsersIcon({ className = "" }: { className?: string }) {
  return (
    <svg
      className={className}
      viewBox="0 0 20 20"
      fill="currentColor"
      aria-hidden="true"
    >
      <path
        fillRule="evenodd"
        d="M10 10a4 4 0 1 0 0-8 4 4 0 0 0 0 8Zm-7.5 8a7.5 7.5 0 0 1 15 0 .75.75 0 0 1-1.5 0A6 6 0 0 0 4 18h-.5a.75.75 0 0 1-1-1.5Z"
        clipRule="evenodd"
      />
    </svg>
  );
}

export function SparkleIcon({ className = "" }: { className?: string }) {
  return (
    <svg
      className={className}
      viewBox="0 0 20 20"
      fill="currentColor"
      aria-hidden="true"
    >
      <path
        fillRule="evenodd"
        d="M10 1.5a.75.75 0 0 1 .728.568l1.07 3.778 3.778 1.07a.75.75 0 0 1 0 1.456l-3.778 1.07-1.07 3.778a.75.75 0 0 1-1.456 0l-1.07-3.778-3.778-1.07a.75.75 0 0 1 0-1.456l3.778-1.07 1.07-3.778A.75.75 0 0 1 10 1.5Z"
        clipRule="evenodd"
      />
    </svg>
  );
}

export function ShieldIcon({ className = "" }: { className?: string }) {
  return (
    <svg
      className={className}
      viewBox="0 0 20 20"
      fill="currentColor"
      aria-hidden="true"
    >
      <path
        fillRule="evenodd"
        d="M10 1.5 3.5 4v5.25c0 3.63 2.72 7.03 6.5 8.25 3.78-1.22 6.5-4.62 6.5-8.25V4L10 1.5Zm0 2.06 4.5 1.74v3.95c0 2.7-1.94 5.25-4.5 6.32-2.56-1.07-4.5-3.62-4.5-6.32V5.3L10 3.56Z"
        clipRule="evenodd"
      />
    </svg>
  );
}

export function MenuIcon({ className = "" }: { className?: string }) {
  return (
    <svg
      className={className}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.9"
      strokeLinecap="round"
      aria-hidden="true"
    >
      <path d="M4 7h16M4 12h16M4 17h16" />
    </svg>
  );
}

export function CloseIcon({ className = "" }: { className?: string }) {
  return (
    <svg
      className={className}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.9"
      strokeLinecap="round"
      aria-hidden="true"
    >
      <path d="M6 6l12 12M18 6L6 18" />
    </svg>
  );
}

export function GlobeIcon({ className = "" }: { className?: string }) {
  return (
    <svg
      className={className}
      viewBox="0 0 20 20"
      fill="currentColor"
      aria-hidden="true"
    >
      <path
        fillRule="evenodd"
        d="M10 18a8 8 0 1 0 0-16 8 8 0 0 0 0 16Zm0-1.5a6.5 6.5 0 1 1 0-13 6.5 6.5 0 0 1 0 13Zm0-1.5c-1.9 0-3.9-2.1-3.9-5s2-5 3.9-5 3.9 2.1 3.9 5-2 5-3.9 5Zm0-1c-.9 0-1.9-1.3-1.9-4s1-4 1.9-4 1.9 1.3 1.9 4-1 4-1.9 4Z"
        clipRule="evenodd"
      />
    </svg>
  );
}

export function QuoteIcon({ className = "" }: { className?: string }) {
  return (
    <svg
      className={className}
      viewBox="0 0 24 24"
      fill="currentColor"
      aria-hidden="true"
    >
      <path d="M9.4 5.5C6.1 6.9 4 9.7 4 13.2c0 3.3 1.9 5.3 4.4 5.3 2.1 0 3.6-1.5 3.6-3.4 0-1.9-1.3-3.2-3.1-3.2-.3 0-.7 0-.9.1.3-1.6 1.6-3.2 3.3-4.1l-1.9-2.4Zm9.6 0c-3.3 1.4-5.4 4.2-5.4 7.7 0 3.3 1.9 5.3 4.4 5.3 2.1 0 3.6-1.5 3.6-3.4 0-1.9-1.3-3.2-3.1-3.2-.3 0-.7 0-.9.1.3-1.6 1.6-3.2 3.3-4.1L19 5.5Z" />
    </svg>
  );
}

export function RefreshIcon({ className = "" }: { className?: string }) {
  return (
    <svg
      className={className}
      viewBox="0 0 20 20"
      fill="currentColor"
      aria-hidden="true"
    >
      <path
        fillRule="evenodd"
        d="M15.312 5.97a.75.75 0 0 1 0 1.06l-2.5 2.5a.75.75 0 0 1-1.06 0l-2.5-2.5a.75.75 0 1 1 1.06-1.06l1.22 1.22A5.5 5.5 0 0 0 5.5 13h-1a.5.5 0 0 0 0 1H6a.5.5 0 0 0 .5-.5V12a.5.5 0 0 0-1 0v.04A4.5 4.5 0 0 1 12.7 7.9l-1.39 1.39a.75.75 0 1 0 1.06 1.06l2.94-2.94a.75.75 0 0 0 0-1.06Z"
        clipRule="evenodd"
      />
    </svg>
  );
}

export function CreditCardIcon({ className = "" }: { className?: string }) {
  return (
    <svg
      className={className}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.7"
      aria-hidden="true"
    >
      <rect x="3.5" y="6.5" width="17" height="12" rx="2.5" />
      <path d="M3.5 10.5h17" />
    </svg>
  );
}
