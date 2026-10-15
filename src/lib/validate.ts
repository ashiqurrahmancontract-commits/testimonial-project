// src/lib/validate.ts
//
// Step 3.3 — Zod schemas for validating inbound data on the Testimonial
// Collection Platform. Used by both the API route (Step 3.5) and the form
// page (Step 3.7) so the same rules apply in both places.
//
// Source-of-truth for fields and nullability: prisma/schema.prisma.
// Source-of-truth for length limits: this file (provisional, see AGENTIC_NOTES
// §4 item 2). Source-of-truth for the rating range: this file (Q4, "1-5 or
// absent"). v1 has no anonymous fallback (Q7); author_name is required.

import { z } from "zod";

// --- Constants (provisional; revisit when the course's data-modeling lesson
// is checked, per AGENTIC_NOTES §4 item 2) ---------------------------------

export const LIMITS = {
  titleMin: 1,
  titleMax: 200,
  customMessageMin: 1,
  customMessageMax: 2000,
  authorNameMin: 1,
  authorNameMax: 100,
  contentMin: 1,
  contentMax: 5000,
} as const;

// --- Reusable building blocks ----------------------------------------------

// A 1-5 star rating, or null/undefined (no rating submitted).
// Application-level only: SQLite cannot enforce `CHECK` via Prisma, so the
// range is validated here (Q4, AGENTIC_NOTES §4 item 3).
const ratingSchema = z
  .union([z.literal(null), z.undefined(), z.coerce.number().int().min(1).max(5)])
  .transform((v) => (v == null ? null : v));

// --- Space (create) --------------------------------------------------------

// Used by POST /api/spaces (Step 3.5). Fields and types match the
// TestimonialSpace model in prisma/schema.prisma:
//   title           String  (required, slug derived from this)
//   custom_message  String  (required)
export const createSpaceSchema = z.object({
  title: z
    .string()
    .trim()
    .min(LIMITS.titleMin, `Title must be at least ${LIMITS.titleMin} character.`)
    .max(LIMITS.titleMax, `Title must be at most ${LIMITS.titleMax} characters.`),
  custom_message: z
    .string()
    .trim()
    .min(
      LIMITS.customMessageMin,
      `Custom message must be at least ${LIMITS.customMessageMin} character.`,
    )
    .max(
      LIMITS.customMessageMax,
      `Custom message must be at most ${LIMITS.customMessageMax} characters.`,
    ),
});
export type CreateSpaceInput = z.infer<typeof createSpaceSchema>;

// --- Testimonial (create) — defined here so the public submission step
// (Step 4) can reuse the same schema without a new file. ---------------------

// Used by POST /api/spaces/[slug]/testimonials (Step 4). Fields and types
// match the Testimonial model in prisma/schema.prisma:
//   author_name  String  (required, Q7)
//   content      String  (required, Q7)
//   rating       Int?    (optional 1-5, Q4)
export const createTestimonialSchema = z.object({
  author_name: z
    .string()
    .trim()
    .min(
      LIMITS.authorNameMin,
      `Name must be at least ${LIMITS.authorNameMin} character.`,
    )
    .max(
      LIMITS.authorNameMax,
      `Name must be at most ${LIMITS.authorNameMax} characters.`,
    ),
  content: z
    .string()
    .trim()
    .min(LIMITS.contentMin, `Testimonial must be at least ${LIMITS.contentMin} character.`)
    .max(LIMITS.contentMax, `Testimonial must be at most ${LIMITS.contentMax} characters.`),
  rating: ratingSchema.optional(),
});
export type CreateTestimonialInput = z.infer<typeof createTestimonialSchema>;

// --- Helper: format Zod errors for JSON responses --------------------------

// Returns a stable `{ field: message }` map suitable for sending back from
// API routes. Step 3.5 will use this; the form page (Step 3.7) can do its
// own client-side mapping if it wants different copy.
export function flattenZodErrors(err: z.ZodError): Record<string, string> {
  const out: Record<string, string> = {};
  for (const issue of err.issues) {
    const path = issue.path.length ? issue.path.join(".") : "_root";
    // First message wins per field; keeps the response stable.
    if (!(path in out)) out[path] = issue.message;
  }
  return out;
}
