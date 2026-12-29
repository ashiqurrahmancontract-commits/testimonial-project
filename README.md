# testimonial-project

Course project - testimonial application

> **Note:** This repository was initialized with the short banner above. The
> complete project documentation, build progress, and links to all design
> documents follow below.

---

# Testimonial Project



## Overview

A testimonial collection application built as a course project using an AI-assisted development workflow.



## Planned Features `[Provisional]`

> **Status:** These are *planned* features, not implemented ones. Every entry below is tagged `[Provisional]` until the course's full *Project Requirements* lesson is checked. See `PRD_Testimonial_Collection_Platform.md` and `SRS_Testimonial_Collection_Platform.md` for the full provisional requirements.

- A coach can create one or more testimonial collection spaces. `[Provisional]` (Q9)
- Each space has a **title** and a **custom message** set by the coach. `[Provisional]`
- After creation, the app shows **Copy** and **Visit** actions for the space's public URL. `[Provisional]`
- A visitor opens the public URL and sees the space's title and custom message. `[Provisional]`
- A visitor submits a testimonial with a **name** (required) and **text** (required), plus an **optional 1-5 star rating**. `[Provisional]` (Q4, Q7)
- A "Submit Another Testimonial" button on the public page lets the visitor submit again. `[Provisional]` (Q6)
- The coach sees collected testimonials in a **dashboard** with a summary line (count + average rating) and a newest-first list, each row with an **Edit** button. `[Provisional]` (Q5, Q11)
- Unlimited submissions per space; no visitor identity tracking, no cookies, no email verification. `[Provisional]` (Q8)
- v1 has **no coach login** — single local coach. `[Provisional]` (Q2)
- v1 runs **locally at `http://localhost:3000`**; deploy deferred unless the course requires it. `[Provisional]` (Q10)



## Planned Stack and Workflow `[Provisional]`

> **Status:** This is the *planned* stack, not a confirmed one. No code has been written yet.

- **Stack:** Next.js (App Router) + TypeScript + Prisma + SQLite, local-only. `[Provisional]` (Q1)
- **Environment verified:** Node v24.21.0, npm 11.19.0 on Windows (MINGW64). SQLite is bundled by Prisma — no separate install required.
- **Workflow per feature:** Plan -> Approve -> Implement -> Verify -> Record. No step runs without explicit approval. `[Provisional]` (Q14)
- **Implementation order:** scaffold -> schema -> create-space flow -> two parallel feature branches -> merge + test -> edit + "Submit Another Testimonial". `[Provisional]` (Q14)



## Planned Agentic Techniques `[Planned - not yet executed]`

> **Status:** These are *planned* techniques, not completed ones. They are listed here only because the course asks for at least two. Do **not** mark them as used in any deliverable until they have actually been used and evidence is captured.

- **Subagents** - a real, specific sub-task (e.g., Next.js + Prisma setup check, or feature review) will be dispatched to a sub-agent and recorded. `[Planned]`
- **At least one Skill** - a real skill will be used for a real development task; the skill name and what it helped accomplish will be recorded. `[Planned]`
- **Parallel task with clean merge** - two feature branches (`feature/public-submission`, `feature/dashboard-list`) developed in parallel, then merged into `main` and integration-tested. `[Planned]`



## Development Workflow

- Plan each feature before implementation.
- Implement features in small steps.
- Test each feature and fix problems.
- Document completed and incomplete features.
- Do not claim a tool, agent, skill, or merge succeeded until there is evidence. (Tool accuracy rule from `PRD` / `SRS` Section 8.)



## Build progress

A short, evidence-first log of completed implementation steps. Each entry links to a commit hash on `main` and lists the deliverables. Updated as steps land.

### Step 1 — Scaffold Next.js + Prisma `[Done]`

- **Commit:** `b8b92d3 chore: scaffold Next.js + Prisma` on `main` (22 files, 9,332 insertions).
- **Deliverables:** Next.js 16.4.0 (App Router, TypeScript, Tailwind 4, ESLint 9) scaffold; `prisma/schema.prisma` and `prisma7.config.ts` from `npx prisma init --datasource-provider sqlite`; `dotenv`, `prisma@7.10.0`, `@prisma/client@7.10.0`, `zod@4.6.7` installed; `.gitignore` updated to ignore the Prisma-generated client, vendor skill folders, and the local SQLite file; default Next.js page verified (HTTP 200).
- **Not yet built:** no application features (no API routes, no product pages), no schema models, no migrations. Database is not yet created.
- See `AGENTIC_NOTES.md` Section 2 for full evidence.

### Step 2 — Initial Prisma schema and migration `[Done]`

- **Commit:** `bf1d6fe feat(db): initial Prisma schema and migration` on `main` (6 files, 98 insertions, 7 deletions).
- **Deliverables:** `prisma/schema.prisma` rewritten with the `TestimonialSpace` and `Testimonial` models from `DATA_MODEL.md` v0.1 (cuid IDs, `onDelete: Cascade` on the FK, two indexes, snake_case table names via `@@map`); `prisma/migrations/20261014125158_init/migration.sql` generated and applied; `dev.db` (SQLite) created at the project root, gitignored; `dotenv` installed; `.gitignore` updated to ignore the project-root `dev.db` and `dev.db-journal`.
- **Verified:** `npx prisma migrate status` reports `Database schema is up to date.`
- **Not yet built:** no application code uses the schema yet; no API routes; no UI.
- See `AGENTIC_NOTES.md` Section 3 for full evidence, including the migration SQL.

### Step 3 — Coach spaces API + home + success page `[Done]`

- **Commit:** `9deb8f7 docs: capture Steps 1-2 evidence in README and AGENTIC_NOTES` on `main`.
- **Deliverables:** Zod-backed `createSpaceSchema`, Prisma 7 driver-adapter singleton (`src/lib/db.ts`), slug helper, `POST /api/spaces`, coach home page, `created/[slug]` success page, dashboard shell.

### Step 4 — Public submission + dashboard list + edit `[Done]`

- **Deliverables:** `POST /api/spaces/[slug]/testimonials`, public submission page at `/s/[slug]`, dashboard list with newest-first ordering, average-rating summary, per-row edit affordance, empty state, and 404 / error paths.

### Step 5 — Stripe billing + subscription gating `[Done]`

- **Commit:** `300db21 feat(billing): add Stripe subscription flow and gating` on `main` (32 files, 5,602 insertions, 78 deletions).
- **Deliverables:** `BillingStatus` enum + `stripe_customer_id`, `stripe_subscription_id`, `billing_period_end` columns on `TestimonialSpace`; `src/lib/billing.ts` config helper; `POST /api/billing/checkout`, `POST /api/billing/portal`, `POST /api/billing/webhook` (signature-verified, idempotent, only path that mutates `billing_status`); public `/billing` pricing page and `/billing/return` post-checkout confirmation; server-side 402 gate on new submissions when the space is not accepting them; `BillingBanner` on the dashboard when status is not `ACTIVE`; Stripe SDK pinned to `2026-09-30.endive` API version; `extractSubscriptionId()` helper for `parent.subscription_details.subscription` shape.

### Step 6 — Full UI/UX redesign (Elegant Crimson + Cream) `[Done]`

- **Scope:** Every page and component was replaced — homepage, header/navigation, footer, space creation, the creation-success page, the public testimonial page, the owner dashboard, the billing pages, and every loading / empty / success / error / not-found state.
- **Design system:** A new token set in `src/app/globals.css` built on CSS custom properties — primary crimson `#A51D36`, warm cream background `#FAF6EF`, soft ivory secondary surface `#F2EADF`, deep charcoal text `#292524`, warm neutral borders, and distinct accessible success / warning / error / info colours. Reusable primitives live in `src/app/_components/ui.tsx`.
- **Bilingual (English + বাংলা):** A visible switcher in the header, a full bilingual dictionary with compile-enforced key parity, and a client-side locale store that persists across navigation and refresh. Bengali uses Hind Siliguri; English uses Inter. **User-generated testimonials are never machine-translated** — submitted content is preserved exactly as written.
- **Dashboard integrity:** every figure shown is computed from real database rows. Because the schema has no status column, the dashboard reports total testimonials, count carrying a rating, average rating, and the latest submission instead of inventing "pending / approved" figures. There are no decorative charts.
- **Responsive & accessible:** dedicated mobile layouts (not a shrunken desktop), a mobile navigation sheet with scroll lock and Escape-to-close, skip link, focus-visible rings, `aria-invalid` / `aria-describedby` form feedback, a keyboard-operable star rating, and a global `prefers-reduced-motion` block.
- **Backend untouched:** no schema change, no API contract change, no mock data.
- **Verified:** `npx tsc --noEmit`, `npm run lint`, and `npm run build` all pass clean. Every route, every API endpoint (including its validation and error paths), all three interactive flows, and the full bilingual switch were exercised in a real browser with zero console errors.
- See `AGENTIC_NOTES.md` Section 3A for the full evidence trail and the list of defects found and fixed during verification.

## Status

Steps 1 through 5 are **done** on `main` as commits `b8b92d3`, `bf1d6fe`, `9deb8f7`, and `300db21`. Step 6 — the full UI/UX redesign — is complete and verified in the working tree. All product/architecture decisions in this repo remain `[Provisional]` until verified against the course's full *Project Requirements* lesson. See **Build progress** above for what is done and `AGENTIC_NOTES.md` for the evidence trail.



## Documentation

| File | Purpose |
|---|---|
| `README.md` | This file. Project overview, planned features, planned stack, status. |
| `CLAUDE.md` | Project rules and commands for AI coding assistants working in this repo. |
| `PRD_Testimonial_Collection_Platform.md` | Product Requirements Document (Draft v0.2). |
| `SRS_Testimonial_Collection_Platform.md` | Software Requirements Specification (Draft v0.2). |
| `DATA_MODEL.md` | Provisional data model with Mermaid `erDiagram`. |
| `AGENTIC_NOTES.md` | Evidence trail: per-step commands, outputs, and verification. Updated as work progresses. |



## Agentic Tools

To be documented after confirming which tools are actually used. Planned techniques are listed under **Planned Agentic Techniques** above; nothing is recorded as "used" yet.
