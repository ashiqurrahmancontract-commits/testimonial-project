// src/app/api/testimonials/[id]/route.ts
//
// Step 4.4 — PATCH endpoint used by the coach dashboard to edit a
// testimonial (Q5). Visitors cannot edit (SRS-FR-021).
//
//   PATCH /api/testimonials/[id]
//        body: { content?, rating? }  (one or both)
//        -> { testimonial } (200), { errors } (400), or { error } (404/500)
//
// v1 has no coach login (Q2), so this endpoint is same-origin only and
// not authenticated. Any user with access to http://localhost:3000 can
// edit any testimonial. Cross-coach privacy is moot in v1.
//
// Source-of-truth:
//   - prisma/schema.prisma (Testimonial model)
//   - src/lib/db.ts (prisma client singleton)

import { NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/db";
import { flattenZodErrors, LIMITS } from "@/lib/validate";

type Params = { id: string };

// Body is a partial update: at least one of content/rating must be present.
const patchTestimonialSchema = z
  .object({
    content: z
      .string()
      .trim()
      .min(LIMITS.contentMin, `Testimonial must be at least ${LIMITS.contentMin} character.`)
      .max(LIMITS.contentMax, `Testimonial must be at most ${LIMITS.contentMax} characters.`),
    rating: z
      .union([z.literal(null), z.coerce.number().int().min(1).max(5)])
      .optional(),
  })
  .strict()
  .refine(
    (v) => v.content !== undefined || v.rating !== undefined,
    { message: "Provide at least one field to update (content or rating)." },
  );

export async function PATCH(
  req: Request,
  ctx: { params: Promise<Params> },
): Promise<NextResponse> {
  const { id } = await ctx.params;

  // 1. Confirm the testimonial exists.
  let existing;
  try {
    existing = await prisma.testimonial.findUnique({
      where: { id },
      select: { id: true },
    });
  } catch (e) {
    console.error("PATCH /api/testimonials/[id] findUnique failed:", e);
    return NextResponse.json(
      { error: "Failed to update testimonial." },
      { status: 500 },
    );
  }
  if (!existing) {
    return NextResponse.json(
      { error: "Testimonial not found." },
      { status: 404 },
    );
  }

  // 2. Read and parse body.
  let raw: string;
  try {
    raw = await req.text();
  } catch {
    return NextResponse.json(
      { errors: { _root: "Could not read request body." } },
      { status: 400 },
    );
  }
  if (raw.trim() === "") {
    return NextResponse.json(
      { errors: { _root: "Request body is empty." } },
      { status: 400 },
    );
  }
  let body: unknown;
  try {
    body = JSON.parse(raw);
  } catch {
    return NextResponse.json(
      { errors: { _root: "Invalid JSON." } },
      { status: 400 },
    );
  }

  // 3. Validate.
  const parsed = patchTestimonialSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { errors: flattenZodErrors(parsed.error) },
      { status: 400 },
    );
  }
  const input = parsed.data;

  // 4. Persist only the fields the user provided.
  const data: { content?: string; rating?: number | null } = {};
  if (input.content !== undefined) data.content = input.content;
  if (input.rating !== undefined) data.rating = input.rating; // null is valid

  try {
    const updated = await prisma.testimonial.update({
      where: { id },
      data,
      select: {
        id: true,
        author_name: true,
        content: true,
        rating: true,
        created_at: true,
        updated_at: true,
      },
    });
    return NextResponse.json({ testimonial: updated }, { status: 200 });
  } catch (e) {
    console.error("PATCH /api/testimonials/[id] update failed:", e);
    return NextResponse.json(
      { error: "Failed to update testimonial." },
      { status: 500 },
    );
  }
}
