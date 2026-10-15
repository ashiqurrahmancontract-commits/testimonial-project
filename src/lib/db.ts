// src/lib/db.ts
//
// Step 3.2 — Prisma Client singleton for the Testimonial Collection Platform.
// Source-of-truth: prisma/schema.prisma, prisma7.config.ts, AGENTIC_NOTES.md §3.
//
// Uses Prisma 7's new driver-adapter pattern with better-sqlite3 (per
// @prisma/adapter-better-sqlite3@^7). All Step 3+ server code should import
// `prisma` from this file rather than instantiating PrismaClient directly,
// so the same client (and connection) is reused across requests and HMR.

import { PrismaBetterSqlite3 } from "@prisma/adapter-better-sqlite3";
import { PrismaClient } from "@/generated/prisma/client";

declare global {
  // Reuse the client across hot reloads in dev. Without this, every code
  // change in dev would open a new SQLite connection and exhaust the pool.
  var __prisma: PrismaClient | undefined;
}

function makeClient(): PrismaClient {
  const url = process.env.DATABASE_URL ?? "file:./dev.db";
  const adapter = new PrismaBetterSqlite3({ url });
  return new PrismaClient({ adapter });
}

export const prisma: PrismaClient = global.__prisma ?? makeClient();

if (process.env.NODE_ENV !== "production") {
  global.__prisma = prisma;
}
