# CLAUDE.md

Project rules and commands for AI coding assistants working in this repository.

**Document status:** Draft v0.1 - provisional. **Not yet exercised** against a real run. Every command in the *Project Commands* section is tagged `[Planned - verify after first run]`.



## 1. Scope of this file

This file tells an AI coding assistant (Claude Code, Puku CLI, or a compatible tool) what this project is, what commands are available, and what rules to follow when changing code. It is **not** a user-facing README; for that, see `README.md`.



## 2. Project summary

- **Project:** Testimonial Collection Platform (course project).
- **Planned stack:** Next.js (App Router) + TypeScript + Prisma + SQLite, local-only.
- **No application code exists yet.** No `package.json`, no `node_modules`, no scaffold. This file describes *what will be set up*, with each command tagged `[Planned - verify after first run]`.
- **All product decisions are provisional** (Q1-Q14) until the course's *Project Requirements* lesson is verified. See `PRD_Testimonial_Collection_Platform.md` and `SRS_Testimonial_Collection_Platform.md`.
- **Data model:** see `DATA_MODEL.md`.



## 3. Project commands `[Planned - verify after first run]`

> **Do not run any of these yet.** They are the commands we *plan* to use after the scaffold is created in the next phase. Each must be approved before first use.

### 3.1 Scaffolding and dependencies

- `npx create-next-app@latest .` - initialise the Next.js app in the current directory. (TypeScript: yes; App Router: yes; Tailwind: yes (planned); ESLint: yes; src/ dir: yes; import alias default.) `[Planned]`
- `npm install prisma @prisma/client` - install Prisma. `[Planned]`
- `npm install -D @types/node` - install Node type definitions if missing. `[Planned]`
- `npm install zod` - install Zod for server-side input validation. `[Planned]`

### 3.2 Prisma

- `npx prisma init --datasource-provider sqlite` - create `prisma/schema.prisma` and `.env` with `DATABASE_URL`. `[Planned]`
- Edit `prisma/schema.prisma` to match `DATA_MODEL.md`. `[Planned]`
- `npx prisma migrate dev --name init` - create the first migration and the SQLite file. `[Planned]`
- `npx prisma generate` - regenerate the Prisma client after schema changes. `[Planned]`
- `npx prisma studio` - open a local GUI for the database. `[Planned]`

### 3.3 Run, build, lint, test

- `npm run dev` - start the dev server at `http://localhost:3000`. `[Planned]`
- `npm run build` - production build. `[Planned]`
- `npm run start` - run the production build. `[Planned]`
- `npm run lint` - run ESLint. `[Planned]`
- `npm run typecheck` (alias for `tsc --noEmit`) - TypeScript-only check. `[Planned]`



## 4. Project rules

These are binding for any AI coding assistant (and for the human) when changing code in this repo.

### 4.1 Plan -> Approve -> Implement -> Verify -> Record

For every meaningful feature:

1. **Plan:** the assistant inspects context and proposes a small plan.
2. **Approve:** the human reviews and approves the plan before any change.
3. **Implement:** change **only** the agreed scope.
4. **Verify:** run the app/tests and compare the result with the requirement.
5. **Record:** note results, gaps, and follow-up tasks.

### 4.2 No silent scope expansion

- Do not edit files outside the agreed scope without asking.
- Do not introduce new dependencies without approval.
- Do not run `npm install`, `npx create-next-app`, or any other generator/command without approval.

### 4.3 Tool accuracy rule (Q12)

- Do **not** mark a tool, sub-agent, skill, hook, MCP server, OpenSpec, or parallel-branch merge as "used" in any document or commit message unless it was actually used and verified.
- Planned-but-not-yet-executed items are tagged `[Planned - not yet executed]`. Promote them to "used" only after evidence is captured.

### 4.4 Provisional decisions

- Every product/architecture decision recorded in the docs is `[Provisional]` until the course's *Project Requirements* lesson is checked.
- If a course lesson contradicts a `[Provisional]` decision, raise it with the human **before** changing code. Update the PRD/SRS and re-approve.

### 4.5 Git / branches

- Default branch: `main`.
- Planned feature branches (Q12):
  - `feature/public-submission` - the public testimonial submission page.
  - `feature/dashboard-list` - the coach dashboard list of testimonials.
- Do **not** create branches, commits, or PRs without explicit approval. No `git push` without approval.

### 4.6 Documentation is the source of truth

- `README.md` - user-facing overview, status, planned stack, planned features, planned techniques.
- `PRD_Testimonial_Collection_Platform.md` - product direction (Draft v0.2).
- `SRS_Testimonial_Collection_Platform.md` - functional + non-functional requirements (Draft v0.2).
- `DATA_MODEL.md` - provisional v0.1 data model with Mermaid `erDiagram`.
- When any of these changes, the others should be checked for consistency.



## 5. Conventions `[Planned]`

These are the conventions we *plan* to follow once the scaffold exists. They are not yet in force.

### 5.1 File / folder layout

- Next.js App Router under `src/app/`.
  - `src/app/page.tsx` - coach home (list of spaces + Create button).
  - `src/app/new/page.tsx` - create-a-space form.
  - `src/app/s/[slug]/page.tsx` - public submission page.
  - `src/app/dashboard/[slug]/page.tsx` - coach dashboard for a space.
  - `src/app/api/spaces/route.ts` - POST create space, GET list spaces.
  - `src/app/api/spaces/[slug]/route.ts` - GET a single space (for the dashboard).
  - `src/app/api/spaces/[slug]/testimonials/route.ts` - POST create testimonial, GET list testimonials.
  - `src/app/api/testimonials/[id]/route.ts` - PATCH edit testimonial, DELETE not in v1.
- Prisma schema at `prisma/schema.prisma`.
- Environment variables in `.env` (gitignored). `DATABASE_URL="file:./dev.db"`.

### 5.2 Validation

- Server-side validation with Zod for all POST/PATCH bodies.
- Required fields: `title`, `custom_message` for spaces; `author_name`, `content` for testimonials.
- Optional fields: `rating` (integer 1-5) for testimonials.
- All errors return a useful message to the UI; never silent failure (SRS-NFR-005).

### 5.3 Naming

- Branch names: `feature/<short-name>` or `fix/<short-name>`.
- Commit messages: short imperative subject, optional body explaining *why*.
- File names: kebab-case for routes, PascalCase for React components.



## 6. Cross-references

- Product direction: `PRD_Testimonial_Collection_Platform.md`.
- Detailed requirements: `SRS_Testimonial_Collection_Platform.md`.
- Data model: `DATA_MODEL.md`.
- User-facing overview: `README.md`.
