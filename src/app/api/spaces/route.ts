// src/app/api/spaces/route.ts
//
// Step 3.5 — API route for the TestimonialSpace collection.
//
//   GET  /api/spaces  -> list all spaces, newest first, with testimonial counts.
//   POST /api/spaces  -> create a new space. Body: { title, custom_message }.
//                        Returns: { slug } on 201, or { errors } on 400.
//
// Source-of-truth:
//   - prisma/schema.prisma (TestimonialSpace model)
//   - src/lib/db.ts (prisma client singleton)
//   - src/lib/validate.ts (createSpaceSchema, flattenZodErrors)
//   - src/lib/slug.ts (generateSlug, collision-retry)
//
// v1 has no coach login (Q2), no rate limit (Q8), no deploy (Q10). The route
// is same-origin only and is not authenticated. Anyone with access to
// http://localhost:3000 can list and create spaces.

import { NextResponse } from "next/server";
import { Prisma } from "@/generated/prisma/client";
import { prisma } from "@/lib/db";
import { createSpaceSchema, flattenZodErrors } from "@/lib/validate";
import { generateSlug } from "@/lib/slug";

// --- Constants -------------------------------------------------------------

/** Max attempts to allocate a unique slug before giving up. */
const MAX_SLUG_ATTEMPTS = 5;

// --- Helpers ---------------------------------------------------------------

/**
 * True if `e` is a Prisma UNIQUE-constraint violation on the given column.
 * v7 reports this as error code "P2002" with `meta.target` listing the
 * column(s). We only retry on slug collisions.
 */
function isUniqueViolation(
  e: unknown,
  column: string,
): e is Prisma.PrismaClientKnownRequestError {
  return (
    e instanceof Prisma.PrismaClientKnownRequestError &&
    e.code === "P2002" &&
    Array.isArray(e.meta?.target) &&
    (e.meta.target as string[]).includes(column)
  );
}

// --- GET /api/spaces -------------------------------------------------------

export async function GET(): Promise<NextResponse> {
  try {
    const spaces = await prisma.testimonialSpace.findMany({
      orderBy: { created_at: "desc" },
      include: { _count: { select: { testimonials: true } } },
    });
    return NextResponse.json({ spaces });
  } catch (e) {
    console.error("GET /api/spaces failed:", e);
    return NextResponse.json(
      { error: "Failed to load spaces." },
      { status: 500 },
    );
  }
}

// --- POST /api/spaces ------------------------------------------------------

export async function POST(req: Request): Promise<NextResponse> {
  // 1. Read and parse the body.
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

  // 2. Validate.
  const parsed = createSpaceSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { errors: flattenZodErrors(parsed.error) },
      { status: 400 },
    );
  }
  const input = parsed.data;

  // 3. Generate a slug and try to insert, retrying on UNIQUE-collision.
  for (let attempt = 0; attempt < MAX_SLUG_ATTEMPTS; attempt++) {
    const slug = generateSlug(input.title);
    try {
      const space = await prisma.testimonialSpace.create({
        data: {
          title: input.title,
          custom_message: input.custom_message,
          slug,
        },
      });
      return NextResponse.json({ slug: space.slug }, { status: 201 });
    } catch (e) {
      if (isUniqueViolation(e, "slug") && attempt < MAX_SLUG_ATTEMPTS - 1) {
        continue;
      }
      console.error("POST /api/spaces failed:", e);
      return NextResponse.json(
        { error: "Failed to create space." },
        { status: 500 },
      );
    }
  }

  // Unreachable in practice: the loop above always returns or throws 500.
  return NextResponse.json(
    { error: "Could not allocate a unique slug." },
    { status: 500 },
  );
}
