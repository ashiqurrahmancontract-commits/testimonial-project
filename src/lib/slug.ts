// src/lib/slug.ts
//
// Step 3.4 — URL-safe slug generator for the Testimonial Collection Platform.
// Source-of-truth for the algorithm: AGENTIC_NOTES §4 item 1, updated this step.
// Source-of-truth for the length cap: this file (provisional, 80 chars total).
//
// Strategy (deterministic in structure, non-deterministic in random suffix):
//   1. Trim and lowercase the title.
//   2. Replace any run of non-[a-z0-9] characters with "-".
//   3. Strip leading and trailing "-".
//   4. If the result is non-empty, take the first (MAX_TITLE_CHARS) chars,
//      then append "-" + 6 hex chars (crypto.randomBytes(3).toString("hex")).
//   5. If the result of step 3 is empty, return 12 hex chars instead, no
//      title prefix. (E.g., title "!!!", "   ", or non-Latin scripts.)
//
// The caller (the API route in Step 3.5) is responsible for handling a
// UNIQUE-constraint collision on the `slug` column by re-invoking this
// function with the same title; the random suffix gives ~1 in 6e9 odds
// per call. This helper is intentionally pure: no DB, no globals.

import { randomBytes } from "node:crypto";

// --- Constants (provisional; see AGENTIC_NOTES §4 item 1) ----------------

/** Total maximum length of a generated slug (stored in DB and used in /s/<slug>). */
export const SLUG_MAX_LENGTH = 80;

/** Maximum characters of slugified title preserved before the suffix. */
const MAX_TITLE_CHARS = SLUG_MAX_LENGTH - 1 /* "-" */ - 6 /* random */; // 73

/** Length of the random suffix when a title is present. */
const SUFFIX_LEN_WITH_TITLE = 6;

/** Length of the random suffix when the title is empty (all-random slug). */
const SUFFIX_LEN_NO_TITLE = 12;

// --- Slugify the title portion (no random suffix) -------------------------

/**
 * Convert a title into a URL-safe lowercase string containing only
 * [a-z0-9] and "-". Runs of non-[a-z0-9] collapse to a single "-";
 * leading and trailing "-" are stripped. May return "" if the title
 * contains no [a-z0-9] characters at all.
 */
export function slugifyTitle(title: string): string {
  return title
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

// --- Random suffix (pure crypto, [a-z0-9] only) ---------------------------

/**
 * Produce `n` characters of cryptographic randomness, drawn from
 * [0-9a-f] (hex). `n` must be even; `n=6` → 6 hex chars, `n=12` → 12.
 */
function randomHexChars(n: number): string {
  if (n % 2 !== 0) {
    throw new Error(`randomHexChars: n must be even, got ${n}`);
  }
  return randomBytes(n / 2).toString("hex");
}

// --- Public API -----------------------------------------------------------

/**
 * Generate a slug for the given title.
 *
 * Returns a URL-safe string of length <= SLUG_MAX_LENGTH. The structure is
 * deterministic given the title and a random suffix; two calls with the
 * same title produce different slugs (because the suffix is random).
 *
 * The caller should treat the return value as opaque and rely on the
 * database UNIQUE constraint on the `slug` column to detect collisions;
 * on collision, re-call this function with the same title to get a new
 * random suffix.
 */
export function generateSlug(title: string): string {
  const slugified = slugifyTitle(title);
  if (slugified === "") {
    return randomHexChars(SUFFIX_LEN_NO_TITLE);
  }
  const titlePart = slugified.slice(0, MAX_TITLE_CHARS).replace(/-+$/, "");
  return `${titlePart}-${randomHexChars(SUFFIX_LEN_WITH_TITLE)}`;
}

/**
 * Test-only variant of `generateSlug` that takes a deterministic RNG.
 * The RNG must return a string of length exactly SUFFIX_LEN_WITH_TITLE
 * (6) when the title is non-empty, or SUFFIX_LEN_NO_TITLE (12) when it
 * is empty. Used by the verification step.
 */
export function generateSlugWithRng(
  title: string,
  rng: (len: number) => string,
): string {
  const slugified = slugifyTitle(title);
  if (slugified === "") {
    return rng(SUFFIX_LEN_NO_TITLE);
  }
  const titlePart = slugified.slice(0, MAX_TITLE_CHARS).replace(/-+$/, "");
  return `${titlePart}-${rng(SUFFIX_LEN_WITH_TITLE)}`;
}
