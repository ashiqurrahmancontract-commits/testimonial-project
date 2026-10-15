// src/app/api/spaces/[slug]/testimonials/route.ts
//
// Step 4.1 — API route for the Testimonial collection scoped by space slug.
//
//   GET  /api/spaces/[slug]/testimonials
//        -> { testimonials: [...] }  (200), or { error } (404 if no space)
//   POST /api/spaces/[slug]/testimonials
//        -> { id } (201), { errors } (400), or { error } (404/500)
//
// v1 has no coach login (Q2), no rate limit (Q8), no approval queue (Q3).
// Visitors can submit unlimited testimonials per space (Q8). Anonymous
// submission is not enabled in v1 (Q7): author_name is required.
//
// Source-of-truth:
//   - prisma/schema.prisma (Testimonial model)
//   - src/lib/db.ts (prisma client singleton)
//   - src/lib/validate.ts (createTestimonialSchema, flattenZodErrors)

import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { isSpaceAcceptingSubmissions } from "@/lib/billing";
import {
  createTestimonialSchema,
  flattenZodErrors,
} from "@/lib/validate";

type Params = { slug: string };

// --- GET /api/spaces/[slug]/testimonials ----------------------------------

export async function GET(
  _req: Request,
  ctx: { params: Promise<Params> },
): Promise<NextResponse> {
  const { slug } = await ctx.params;
  try {
    const space = await prisma.testimonialSpace.findUnique({
      where: { slug },
      select: { id: true },
    });
    if (!space) {
      return NextResponse.json(
        { error: "Space not found." },
        { status: 404 },
      );
    }
    const testimonials = await prisma.testimonial.findMany({
      where: { space_id: space.id },
      orderBy: { created_at: "desc" },
      select: {
        id: true,
        author_name: true,
        content: true,
        rating: true,
        created_at: true,
        updated_at: true,
      },
    });
    return NextResponse.json({ testimonials });
  } catch (e) {
    console.error("GET /api/spaces/[slug]/testimonials failed:", e);
    return NextResponse.json(
      { error: "Failed to load testimonials." },
      { status: 500 },
    );
  }
}

// --- POST /api/spaces/[slug]/testimonials ---------------------------------

export async function POST(
  req: Request,
  ctx: { params: Promise<Params> },
): Promise<NextResponse> {
  const { slug } = await ctx.params;

  // 1. Resolve the space (404 if missing).
  let space;
  try {
    space = await prisma.testimonialSpace.findUnique({
      where: { slug },
      select: { id: true, billing_status: true },
    });
  } catch (e) {
    console.error("POST /api/spaces/[slug]/testimonials findUnique failed:", e);
    return NextResponse.json(
      { error: "Failed to create testimonial." },
      { status: 500 },
    );
  }
  if (!space) {
    return NextResponse.json(
      { error: "Space not found." },
      { status: 404 },
    );
  }

  // 1b. Billing gate: only ACTIVE spaces accept new submissions.
  if (!isSpaceAcceptingSubmissions(space)) {
    return NextResponse.json(
      {
        error:
          "This space is not currently accepting submissions. The coach needs to activate billing.",
      },
      { status: 402 }, // Payment Required
    );
  }

  // 2. Read and parse the body.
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
  const parsed = createTestimonialSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { errors: flattenZodErrors(parsed.error) },
      { status: 400 },
    );
  }
  const input = parsed.data;

  // 4. Persist.
  try {
    const created = await prisma.testimonial.create({
      data: {
        space_id: space.id,
        author_name: input.author_name,
        content: input.content,
        // `null` is a valid rating (no rating submitted, per Q4).
        rating: input.rating ?? null,
      },
      select: { id: true, created_at: true },
    });
    return NextResponse.json(
      { id: created.id, created_at: created.created_at },
      { status: 201 },
    );
  } catch (e) {
    console.error("POST /api/spaces/[slug]/testimonials create failed:", e);
    return NextResponse.json(
      { error: "Failed to create testimonial." },
      { status: 500 },
    );
  }
}
