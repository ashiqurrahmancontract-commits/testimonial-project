"use client";

// src/app/_components/language-switcher.tsx
//
// The language switcher. Two presentations share one behaviour:
//   * "segmented" — the header control. Two labelled segments side by side,
//     with the active one filled in crimson.
//   * "compact"   — a single button that toggles to the *other* language,
//     used inside the mobile menu.
//
// The chosen locale is written to localStorage by the i18n provider, so it
// survives navigation and page reloads.

import { useI18n } from "@/lib/i18n/provider";
import { LOCALE_SHORT } from "@/lib/i18n/dictionary";
import { GlobeIcon } from "./ui";

export function LanguageSwitcher({
  variant = "segmented",
  className = "",
}: {
  variant?: "segmented" | "compact";
  className?: string;
}) {
  const { locale, setLocale, toggleLocale, t } = useI18n();

  if (variant === "compact") {
    return (
      <button
        type="button"
        onClick={toggleLocale}
        data-language-switcher="compact"
        className={
          "inline-flex w-full items-center justify-between gap-3 rounded-[var(--radius-md)] " +
          "border border-[var(--border-strong)] bg-[var(--surface)] px-4 py-3 " +
          "text-sm font-semibold text-[var(--foreground)] shadow-[var(--shadow-xs)] " +
          "transition hover:border-[var(--crimson)] hover:text-[var(--crimson)] " +
          "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--crimson)] " +
          className
        }
      >
        <span className="flex items-center gap-2.5">
          <GlobeIcon className="size-4 text-[var(--crimson)]" />
          {t("nav.language")}
        </span>
        <span className="rounded-full bg-[var(--crimson-soft)] px-2.5 py-0.5 text-[12px] font-bold text-[var(--crimson-soft-fg)]">
          {locale === "en" ? LOCALE_SHORT.bn : LOCALE_SHORT.en}
        </span>
      </button>
    );
  }

  return (
    <div
      role="group"
      aria-label={t("nav.language")}
      className={
        "inline-flex items-center rounded-full border border-[var(--border-strong)] " +
        "bg-[var(--surface-muted)] p-0.5 shadow-[var(--shadow-xs)] " +
        className
      }
    >
      {(["en", "bn"] as const).map((code) => {
        const active = locale === code;
        const label = code === "en" ? "English" : "বাংলা";
        const next = code === "en" ? "en-US" : "bn-BD";
        return (
          <button
            key={code}
            type="button"
            onClick={() => setLocale(code)}
            aria-pressed={active}
            lang={next}
            data-lang={code}
            data-language-switcher="segmented"
            title={
              code === "en" ? t("nav.switchToEnglish") : t("nav.switchToBengali")
            }
            className={
              "rounded-full px-3 py-1.5 text-[12.5px] font-semibold leading-none " +
              "transition-all duration-200 ease-[var(--ease-out)] " +
              (active
                ? "bg-[var(--crimson)] text-white shadow-[var(--shadow-sm)]"
                : "text-[var(--text-muted)] hover:text-[var(--foreground)]")
            }
          >
            {label}
          </button>
        );
      })}
    </div>
  );
}
