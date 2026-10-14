# Agentic Notes — Testimonial Collection Platform

**Document status:** Step 1 + Step 2 evidence (not yet a full course-submission doc). Updated as work progresses. Do not claim a tool, agent, skill, or merge succeeded until there is evidence.

This file records what was actually done, with the specific commands and outputs that prove it. It supports the course's requirement for "evidence is captured for the submission" (PRD Section 8, SRS Section 8) and the **tool accuracy rule**: only mark a tool, sub-agent, skill, hook, MCP server, or parallel-branch merge as "used" when its use is genuine and verified.

---

## 1. Project state at the time of this note

- Branch: `main`
- Two commits on `main`, both by Ashiqur Rahman Bishal `<ashiqur.bishal@brainstation-23.com>` (set locally for this repo, not `--global`).
- Tracked files: 24.
- Application code: only the Next.js scaffold (`src/app/{layout,page,favicon.ico,globals.css}.tsx/ico/css`). No API routes, no pages beyond the default. No product features built yet.
- Database: `dev.db` exists at the project root, ignored by git. Schema applied (see Section 3.2).

### 1.1 Git log

```
bf1d6fe feat(db): initial Prisma schema and migration
b8b92d3 chore: scaffold Next.js + Prisma
```

### 1.2 Working tree at HEAD

`git status` reports "nothing to commit, working tree clean." All untracked paths (e.g., `node_modules/`, `dev.db`, `src/generated/prisma/`, the three Prisma vendor skill folders) are correctly gitignored.

---

## 2. Step 1 — Scaffold Next.js + Prisma (commit `b8b92d3`)

### 2.1 What was actually done

- Scaffolded a Next.js 16.4.0 app via `npx create-next-app@latest .` with these documented non-interactive flags: `--ts --app --tailwind --eslint --src-dir --import-alias "@/*" --use-npm --no-turbopack --skip-install --disable-git --yes`. The scaffold was generated into a temporary folder (`scaffold-tmp/`) because the project root already contained the five documentation files; relevant files were then copied into the project root (excluding the scaffold's `README.md` and `AGENTS.md` to preserve ours), the temporary folder was deleted, and `package.json`'s `"name"` was set to `"testimonial-project"`.
- Installed three runtime/dev dependencies: `prisma@^7` (`7.10.0`), `@prisma/client@^7` (`7.10.0`), `zod@^4` (`4.6.7`). Other dependencies come from the Next.js scaffold (React 19.3.0, Next 16.4.0, Tailwind 4, ESLint 9, TypeScript 5).
- Ran `npx prisma init --datasource-provider sqlite`. This created `prisma/schema.prisma` (a 14-line starter with no models), `prisma7.config.ts` (Prisma 7's config file, replacing the older `prisma.config.ts`), `.env` (with `DATABASE_URL="file:./dev.db"`), and dropped three vendor-specific agent skill libraries (`.claude/skills/`, `.windsurf/skills/`, `.agents/skills/`) plus `skills-lock.json`.
- Added three ignore rules to `.gitignore` (one for the Prisma-generated client at `src/generated/prisma`, four for the vendor skill folders, and one for the local SQLite file and its journal).
- Verified `npm run dev` boots the default Next.js page (`HTTP 200`, `<title>Create Next App</title>`), then stopped the dev server (the three `next dev` processes I started, identified by their start time and port 3000 owner). Pre-existing node processes were left untouched.
- Configured git identity locally (no `--global`) and committed as `b8b92d3 chore: scaffold Next.js + Prisma` (22 files, 9,332 insertions).

### 2.2 Verification

- `git check-ignore` confirmed `.env`, `node_modules/`, `src/generated/prisma/`, `.agents/`, `.claude/`, `.windsurf/`, and `skills-lock.json` are all gitignored.
- `npx prisma --version` reports `prisma: 7.10.0`, `@prisma/client: 7.10.0`, OS win32, Node v24.21.0. All Prisma engines load (`schema-engine-windows.exe` present in `node_modules/@prisma/engines`).
- `npm run dev` returned HTTP 200 within 8 seconds; HTML body contained the default Next.js "To get started, edit the page.tsx file" copy and the Next.js logo.

### 2.3 Tool-accuracy check (Q12)

- **Subagents**: not yet used. Tagged `[Planned]` per Q12.
- **Skills**: not yet used. Tagged `[Planned]` per Q12.
- **Parallel branches + clean merge**: not yet used. Tagged `[Planned]` per Q12.
- We do **not** mark any of these as "used" in this file or in the docs.

---

## 3. Step 2 — Data model and first migration (commit `bf1d6fe`)

### 3.1 What was actually done

- Installed `dotenv` (required by `prisma7.config.ts`'s `import "dotenv/config";`; without it, every Prisma CLI command would throw `Cannot find module 'dotenv'`).
- Wrote `prisma/schema.prisma` from scratch: two models (`TestimonialSpace`, `Testimonial`) with the fields, types, nullability, indexes, and `onDelete: Cascade` relationship documented in `DATA_MODEL.md` v0.1. SQL table names are pluralized snake_case via `@@map`.
- Added two ignore rules to `.gitignore` for the project-root `dev.db` and `dev.db-journal` (the existing `prisma/*.db` rules did not match because the default `DATABASE_URL` in `.env` points to the project root, not `prisma/`).
- Ran `npx prisma migrate dev --name init`. This generated the Prisma Client to `src/generated/prisma/`, created `prisma/migrations/20261014125158_init/migration.sql` and `prisma/migrations/migration_lock.toml`, and created the SQLite database `dev.db` at the project root. The `migrate dev` output reported: `Applying migration 20261014125158_init` and `Your database is now in sync with your schema.`
- Committed as `bf1d6fe feat(db): initial Prisma schema and migration` (6 files, 98 insertions, 7 deletions).

### 3.2 Migration name and contents

- Migration folder: `prisma/migrations/20261014125158_init/`
- `migration.sql` (verbatim from the commit):

```sql
-- CreateTable
CREATE TABLE "testimonial_spaces" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "title" TEXT NOT NULL,
    "custom_message" TEXT NOT NULL,
    "slug" TEXT NOT NULL,
    "created_at" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" DATETIME NOT NULL
);

-- CreateTable
CREATE TABLE "testimonials" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "space_id" TEXT NOT NULL,
    "author_name" TEXT NOT NULL,
    "content" TEXT NOT NULL,
    "rating" INTEGER,
    "created_at" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" DATETIME NOT NULL,
    CONSTRAINT "testimonials_space_id_fkey" FOREIGN KEY ("space_id") REFERENCES "testimonial_spaces" ("id") ON DELETE CASCADE ON UPDATE CASCADE
);

-- CreateIndex
CREATE UNIQUE INDEX "testimonial_spaces_slug_key" ON "testimonial_spaces"("slug");

-- CreateIndex
CREATE INDEX "testimonials_space_id_idx" ON "testimonials"("space_id");

-- CreateIndex
CREATE INDEX "testimonials_created_at_idx" ON "testimonials"("created_at");
```

### 3.3 Verification

- `npx prisma migrate status`: `Database schema is up to date.`
- The schema's two indexes (`@@index([space_id])`, `@@index([created_at])`) and the unique index on `slug` are all present in the generated SQL.
- The `onDelete: Cascade` on the `Testimonial.space → TestimonialSpace` relation appears in the SQL as `ON DELETE CASCADE`.
- `git check-ignore` confirmed `dev.db` and `dev.db-journal` are gitignored; `git ls-files` confirmed `prisma/migrations/20261014125158_init/migration.sql` and `prisma/migrations/migration_lock.toml` are tracked.

### 3.4 Tool-accuracy check (Q12)

- **Subagents**: not used in Step 2. Tagged `[Planned]`.
- **Skills**: not used in Step 2. Tagged `[Planned]`.
- **Parallel branches + clean merge**: not used in Step 2. Tagged `[Planned]`.

---

## 4. Unresolved decisions (carried forward)

These items remain open per `DATA_MODEL.md` Section 4 and `PRD` Section 11.2, and will be revisited as later steps land:

1. **Slug generation strategy** — TBD. Will be decided in Step 3 (the create-space form). Provisional default: `slugify(title) + 6-char random suffix`, with a random 12-char slug as a fallback if the slugified title is empty.
2. **Length limits** for `title`, `custom_message`, `author_name`, `content` — TBD. Will be enforced in Zod validation in Step 3+. Provisional defaults: title 1–200, custom_message 1–2000, author_name 1–100, content 1–5000.
3. **Rating range** — application-level only (SQLite cannot enforce `CHECK` via Prisma). Zod validation: `.int().min(1).max(5).nullable()`.
4. **Anonymous submissions** — currently `author_name` is required. If the course allows anonymous entries, change to `String?` and add a UI fallback to "Anonymous".
5. **Cascade rule** — `onDelete: Cascade` chosen per `DATA_MODEL.md` Section 4 Q5 (v1 default).
6. **Timestamps** — stored as UTC by Prisma; display formatting at the UI layer in the user's locale.
7. **Prisma 7 driver adapter** — for runtime queries (not CLI), Step 3+ will need `npm install @prisma/adapter-better-sqlite3@^7 better-sqlite3`. The v7 SQLite flow requires a driver adapter (per `.agents/skills/prisma-orm-setup/references/v7-sqlite.md`). **Not used in Step 2 because Step 2 only ran CLI commands.**
8. **Course's full Project Requirements lesson** — not yet transcribed. Every Q1–Q14 decision is still `[Provisional]` per the PRD/SRS.

---

## 5. Next steps (planned)

- **Step 3 — Coach home + create-space flow on `main`**: home page lists spaces, `/new` shows the create form, `/created/[slug]` shows the success screen with Copy and Visit, plus `src/app/api/spaces/route.ts` (POST + GET) and `src/lib/db.ts` (Prisma client singleton). Requires the Prisma driver adapter pair above.
- **Step 4 — Two parallel feature branches** for the public submission page and the dashboard list, then merge into `main`. This is the planned "parallel task with clean merge" (Q12) and the planned site for the first **genuine** Subagent use (code review) and **genuine** Skill use (e.g., `simplify` after each branch lands).
- **Step 5 — Coach edit (PATCH /api/testimonials/[id]) and "Submit Another Testimonial" button** (Q5, Q6).
- **Step 6 — Evidence capture**: this file is updated with the actual subagent task, the actual skill invocation, branch names, commit hashes of the merges, and the integration-test result.
- **Step 7 — README update** with **only** the run instructions that actually work, completed/incomplete features, and the **real** agentic tools used.

---

## 6. Provenance of this file

- Written by the AI coding assistant during the planning session on 2026-10-14.
- All commit hashes, command outputs, and verification results were captured live in the same session; nothing is reconstructed from memory.
- The "Tool-accuracy check" sections in this file are checked against actual usage; this file is updated whenever a new tool/agent/skill/merge is genuinely used.
