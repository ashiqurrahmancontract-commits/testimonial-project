"use client";

// src/app/created/[slug]/_components/copy-visit-buttons.tsx
//
// Copy + open actions for the "space created" page.
//
// The clipboard write is best-effort across three fallbacks:
//   1. navigator.clipboard.writeText
//   2. a hidden textarea + document.execCommand("copy")
//   3. a visible, pre-selected input with a "press Ctrl+C" hint
//
// The third fallback is not decorative — Safari and older mobile browsers
// refuse programmatic clipboard writes without a user gesture, and a coach
// on a phone needs a way out.

import { useRef, useState } from "react";
import { useI18n } from "@/lib/i18n/provider";
import { Button, ButtonAnchor, CheckIcon, CopyIcon, ExternalIcon } from "@/app/_components/ui";

type Mode = "idle" | "copied" | "manual";

export function CopyVisitButtons({
  url,
  visitHref,
}: {
  url: string;
  visitHref: string;
}) {
  const { t } = useI18n();
  const [mode, setMode] = useState<Mode>("idle");
  const manualRef = useRef<HTMLInputElement>(null);

  async function onCopy() {
    // 1) Modern clipboard API.
    if (typeof navigator !== "undefined" && navigator.clipboard?.writeText) {
      try {
        await navigator.clipboard.writeText(url);
        flashCopied();
        return;
      } catch {
        // fall through to the legacy path
      }
    }

    // 2) Legacy fallback: hidden textarea + execCommand.
    if (typeof document !== "undefined") {
      const ta = document.createElement("textarea");
      ta.value = url;
      ta.setAttribute("readonly", "");
      ta.style.position = "fixed";
      ta.style.opacity = "0";
      ta.style.pointerEvents = "none";
      document.body.appendChild(ta);
      ta.select();
      let ok = false;
      try {
        ok = document.execCommand("copy");
      } catch {
        ok = false;
      }
      document.body.removeChild(ta);
      if (ok) {
        flashCopied();
        return;
      }
    }

    // 3) Manual fallback: pre-select the URL in a visible input.
    setMode("manual");
    setTimeout(() => manualRef.current?.select(), 0);
  }

  function flashCopied() {
    setMode("copied");
    window.setTimeout(() => setMode("idle"), 1800);
  }

  return (
    <div>
      <div className="flex flex-col gap-2.5 sm:flex-row">
        <Button onClick={onCopy} variant="secondary" className="flex-1">
          {mode === "copied" ? (
            <>
              <CheckIcon className="size-4 text-[var(--success)]" />
              {t("created.copied")}
            </>
          ) : (
            <>
              <CopyIcon className="size-4" />
              {t("created.copyLink")}
            </>
          )}
        </Button>
        <ButtonAnchor
          href={visitHref}
          target="_blank"
          rel="noopener noreferrer"
          className="flex-1"
        >
          {t("created.openPage")}
          <ExternalIcon className="size-4" />
        </ButtonAnchor>
      </div>

      {mode === "manual" ? (
        <div
          role="status"
          className="animate-fade-up mt-4 rounded-[var(--radius-md)] border border-[color-mix(in_srgb,var(--warning)_32%,var(--border))] bg-[var(--warning-soft)] p-4"
        >
          <p className="mb-2.5 text-[13px] font-medium text-[var(--warning-fg)]">
            {t("created.copyBlocked")}
          </p>
          <input
            ref={manualRef}
            type="text"
            readOnly
            value={url}
            aria-label={t("created.publicUrl")}
            onFocus={(e) => e.currentTarget.select()}
            className="block w-full rounded-[var(--radius-md)] border border-[var(--border-strong)] bg-[var(--surface)] px-3.5 py-2.5 font-mono text-[12.5px] text-[var(--foreground)] focus:border-[var(--crimson)] focus:outline-none focus:shadow-[0_0_0_3px_var(--crimson-ring)]"
          />
        </div>
      ) : null}
    </div>
  );
}
