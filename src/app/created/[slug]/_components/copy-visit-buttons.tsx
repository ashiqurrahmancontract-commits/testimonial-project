"use client";

// src/app/created/[slug]/_components/copy-visit-buttons.tsx
//
// Step 3.8 — Copy + Visit actions for the success page.
// Client Component because `navigator.clipboard` and the "Copied!" feedback
// are browser-only.
//
// Three-layer fallback chain (per SRS-FR-006):
//   1. await navigator.clipboard.writeText(url)
//   2. hidden textarea + document.execCommand("copy")
//   3. visible pre-selected <input> + "Press ⌘/Ctrl+C to copy" hint

import { useRef, useState } from "react";

type Mode = "idle" | "copied" | "manual";

export function CopyVisitButtons({ url }: { url: string }) {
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
    // Defer to next tick so the input is in the DOM and can be selected.
    setTimeout(() => manualRef.current?.select(), 0);
  }

  function flashCopied() {
    setMode("copied");
    window.setTimeout(() => setMode("idle"), 1500);
  }

  return (
    <div>
      <div className="flex flex-wrap gap-2">
        <button
          type="button"
          onClick={onCopy}
          aria-live="polite"
          className="inline-flex items-center gap-2 rounded-lg border border-zinc-300 bg-white px-4 py-2.5 text-sm font-semibold text-zinc-800 shadow-sm transition hover:bg-zinc-50 focus:outline-none focus:ring-2 focus:ring-zinc-900 focus:ring-offset-2 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-100 dark:hover:bg-zinc-800 dark:focus:ring-zinc-300 dark:focus:ring-offset-zinc-900"
        >
          {mode === "copied" ? (
            <>
              <CheckIcon className="size-4 text-emerald-600 dark:text-emerald-400" />
              Copied!
            </>
          ) : (
            <>
              <CopyIcon className="size-4" />
              Copy
            </>
          )}
        </button>
        <a
          href={`/s/${extractSlug(url)}`}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center gap-2 rounded-lg bg-zinc-900 px-4 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-zinc-800 focus:outline-none focus:ring-2 focus:ring-zinc-900 focus:ring-offset-2 dark:bg-zinc-50 dark:text-zinc-900 dark:hover:bg-white dark:focus:ring-zinc-300 dark:focus:ring-offset-zinc-900"
        >
          <ExternalIcon className="size-4" />
          Visit
        </a>
      </div>

      {mode === "manual" && (
        <div
          role="status"
          className="mt-3 rounded-lg border border-amber-200 bg-amber-50 p-3 text-sm text-amber-900 dark:border-amber-800/50 dark:bg-amber-950/30 dark:text-amber-100"
        >
          <p className="mb-2">
            Clipboard access was blocked. Press{" "}
            <kbd className="rounded border border-amber-300 bg-amber-100 px-1.5 py-0.5 font-mono text-xs dark:border-amber-700 dark:bg-amber-900/50">
              ⌘/Ctrl
            </kbd>
            <span className="px-1">+</span>
            <kbd className="rounded border border-amber-300 bg-amber-100 px-1.5 py-0.5 font-mono text-xs dark:border-amber-700 dark:bg-amber-900/50">
              C
            </kbd>{" "}
            to copy the URL below.
          </p>
          <input
            ref={manualRef}
            type="text"
            readOnly
            value={url}
            aria-label="Public URL (select to copy)"
            onFocus={(e) => e.currentTarget.select()}
            className="block w-full rounded-md border border-amber-300 bg-white px-3 py-2 font-mono text-xs text-zinc-800 focus:outline-none focus:ring-2 focus:ring-amber-500 dark:border-amber-700 dark:bg-zinc-950 dark:text-zinc-200"
          />
        </div>
      )}
    </div>
  );
}

// Parse "/s/<slug>" from the absolute URL for the Visit <a href>.
// We keep this tiny and inline rather than importing URL to avoid SSR
// edge cases with relative URLs.
function extractSlug(absoluteUrl: string): string {
  const m = absoluteUrl.match(/\/s\/([^/?#]+)$/);
  return m ? m[1] : "";
}

// --- Icons ----------------------------------------------------------------

function CopyIcon({ className }: { className?: string }) {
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

function ExternalIcon({ className }: { className?: string }) {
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
