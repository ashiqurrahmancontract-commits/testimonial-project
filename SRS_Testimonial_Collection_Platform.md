# Software Requirements Specification (SRS)
## Testimonial Collection Platform

**Document status:** Draft v0.2 — provisional decisions (Q1–Q14) recorded. **Not yet verified** against the course's full *Project Requirements* lesson.
**Source:** Student's description of the course project introduction and assignment brief, plus a Q1–Q14 planning interview on 2026-10-14.
**Warning:** The dedicated *Project Requirements* lesson has not yet been transcribed or verified. Every requirement below tagged `[Provisional]` is a working assumption only. Do not present it as a confirmed course requirement.

---

## 0. Provisional Decisions Log (Q1–Q14)

These decisions were recorded during a planning interview on 2026-10-14. Each row is a working assumption only. They will be revised once the full *Project Requirements* lesson is checked.

| # | Decision | Provisional answer | Source |
|---|---|---|---|
| Q1 | Tech stack | Next.js (App Router) + TypeScript + Prisma + SQLite, local-only. `[Provisional — verify]` | Q1 |
| Q2 | Coach authentication | No coach login in v1. `[Provisional — verify]` | Q2 |
| Q3 | Testimonial visibility | Immediate visibility in coach dashboard. No approval queue. `[Provisional — verify]` | Q3 |
| Q4 | Rating field | Optional 1–5 star rating. Shown if present, hidden if absent. `[Provisional — verify]` | Q4 |
| Q5 | Testimonial editing | Coach edits from dashboard; visitors cannot edit. `[Provisional — verify]` | Q5 |
| Q6 | "New Testimonial" action | "Submit Another Testimonial" button on public page. `[Provisional — verify]` | Q6 |
| Q7 | Required author fields | Name + content required. Rating optional. No email. `[Provisional — verify]` | Q7 |
| Q8 | Re-submission | Unlimited per space. No identity tracking. `[Provisional — verify]` | Q8 |
| Q9 | Multiple spaces | Yes; each space has its own public URL and dashboard. `[Provisional — verify]` | Q9 |
| Q10 | Hosting / public URL | Local-only `http://localhost:3000` in v1. `[Provisional — verify]` | Q10 |
| Q11 | Dashboard contents | Summary line + newest-first list with Edit button. No search/filter/sort in v1. `[Provisional — verify]` | Q11 |
| Q12 | Agentic techniques & parallel task | Planned: Subagents + a Skill; planned parallel task: `feature/public-submission` + `feature/dashboard-list`. **Not yet executed.** `[Planned — verify]` | Q12 |
| Q13 | Data model file | `DATA_MODEL.md` at repo root with Mermaid `erDiagram`. `[Provisional — verify]` | Q13 |
| Q14 | Implementation order | Scaffold → schema → create-space flow → two parallel branches → merge + test → edit + Submit Another. `[Provisional — verify]` | Q14 |

---

## 1. Introduction

### 1.1 Purpose
This document describes preliminary functional and quality requirements for a web application that enables a coach to create a testimonial collection space, share it, and collect and review testimonials. All functional requirements are tagged `[Provisional]` until verified against the course's *Project Requirements* lesson.

### 1.2 Scope
The application includes:
- A coach-facing flow for creating a collection space.
- A title and custom message for each space.
- A shareable URL with Copy and Visit actions.
- A public page for submitting testimonials.
- Rating input planned as optional 1–5 stars (Q4, `[Provisional]`).
- A dashboard for viewing submitted testimonials, with summary line and edit affordance (Q5, Q11, `[Provisional]`).
- Testimonial edit/new actions planned as coach-edit-from-dashboard (Q5) and "Submit Another Testimonial" button on the public page (Q6) — both `[Provisional]`.

### 1.3 Definitions
- **Collection space:** A page created by a coach to request testimonials.
- **Coach:** The person who creates and manages a collection space. In v1 there is no login (Q2); the coach is implicitly the local user running the app.
- **Visitor/author:** A person who opens a shared link and submits a testimonial.
- **Testimonial:** A written account of a person's experience.
- **Rating:** A structured score associated with a testimonial. Provisionally 1–5 stars, optional (Q4, `[Provisional]`).

## 2. Overall Description

### 2.1 Product Perspective
This is a new web application. No framework or application code has been configured in the local repository at the time this draft was prepared. The planned stack (Q1, `[Provisional]`) is **Next.js (App Router) + TypeScript + Prisma + SQLite**, run locally at `http://localhost:3000`.

### 2.2 User Classes
1. **Coach:** Creates a space, shares it, and views/manages collected testimonials. In v1 there is no login (Q2, `[Provisional]`); the coach is the local user.
2. **Visitor/author:** Views a public space and submits a testimonial.

Authentication and identity verification are not specified in v1. If the course requirements add auth, this section will be revised and SRS-FR-019 will be promoted from `[Provisional]` to a binding requirement.

### 2.3 Operating Environment
- A modern web browser.
- Local development on the student's computer.
- A framework and runtime compatible with the **planned** stack: Next.js (App Router) + TypeScript, run via Node.js (Q1, `[Provisional]`).
- A persistent data store is required to retain records across restarts. Provisionally SQLite via Prisma (Q1, `[Provisional]`).

### 2.4 Constraints
- The course assignment allows a stack other than PHP/Laravel if the student has prior experience with it.
- Project must use Git/GitHub.
- A `CLAUDE.md` file is required by the assignment, even if another compatible coding assistant is used; its contents must reflect actual project commands/rules.
- Development evidence must show planning, implementation, verification, and an honest record of tools used.
- At least two agentic techniques and one parallel task with a clean merge are expected by the assignment.

### 2.5 Assumptions and Dependencies
- Coach-created spaces have a shareable public URL.
- The visitor can access the public page without seeing private dashboard information.
- Exact sign-in, approval, and edit permissions must be confirmed.
- The final feature list depends on the full course requirements.

## 3. Functional Requirements

### 3.1 Collection Space Creation
**SRS-FR-001 — Create space**  
The system shall allow an authorized coach to create a testimonial collection space.

**SRS-FR-002 — Set title**  
The system shall allow the coach to provide a title for the collection space.

**SRS-FR-003 — Set custom message**  
The system shall allow the coach to provide a custom message/instruction shown to visitors.

**SRS-FR-004 — Validate creation input**  
The system shall validate required inputs and show a clear message when required information is missing or invalid. Exact field limits are TBD.

**SRS-FR-005 — Confirm creation**  
After successful creation, the system shall show a success confirmation.

**SRS-FR-006 — Provide share actions**  
After creation, the system shall provide:
- **Copy:** Copies the collection URL to the clipboard or shows a fallback if clipboard access fails.
- **Visit:** Opens the collection's public page.

### 3.2 Public Collection Page
**SRS-FR-007 — Open collection**  
The system shall allow a visitor to open a collection using its shareable URL.

**SRS-FR-008 — Display collection details**  
The public page shall display the collection title and custom message configured by the coach.

**SRS-FR-009 — Handle invalid URL**  
The system should show a clear not-found or unavailable message for an invalid or unavailable collection URL.

### 3.3 Testimonial Submission
**SRS-FR-010 — Submit testimonial**  
The system shall provide a form for a visitor to submit a testimonial.

**SRS-FR-011 — Validate testimonial**  
The system shall validate required fields and reject invalid submissions with understandable feedback. Required fields and length limits are TBD.

**SRS-FR-012 — Rating**  
If the full requirements confirm a rating field, the system shall allow the visitor to select a rating and associate it with the testimonial. Rating scale, labels, and whether rating is required are TBD.

**SRS-FR-013 — Submission result**  
After a valid submission, the system shall persist the testimonial and show a success confirmation. If persistence fails, the system shall show an error and avoid falsely reporting success.

### 3.4 Dashboard and Testimonial Management
**SRS-FR-014 — View dashboard**  
The system shall provide the coach with a dashboard or management view for the coach's collection space(s), as confirmed by the course requirements.

**SRS-FR-015 — View testimonials**  
The system shall display testimonials associated with the relevant collection space.

**SRS-FR-016 — Edit testimonial**  
If required by the verified course flow, the system shall allow the authorized role to edit a testimonial and save the change. The permitted role and editable fields must be confirmed.

**SRS-FR-017 — New testimonial action**  
If required by the verified course flow, the system shall support the “New Testimonial” action. Its exact meaning and entry point must be confirmed from the course demo.

**SRS-FR-018 — Data association**  
The system shall associate each testimonial with the correct collection space.

**SRS-FR-019 — Authorization and privacy**  
In v1 there is only a single local coach (no login, per Q2), so cross-coach privacy is not enforced. Public visitors shall not be able to access private management actions. `[Provisional]`

**SRS-FR-020 — Submit Another Testimonial action** *(Q6)*  
After a successful submission, the public page shall show a "Submit Another Testimonial" button that returns the visitor to a fresh, empty submission form. `[Provisional]`

**SRS-FR-021 — Coach edits a testimonial** *(Q5)*  
The dashboard shall provide an Edit affordance on each testimonial that lets the coach change the testimonial text and rating and save the change. Visitors cannot edit testimonials. `[Provisional]`

**SRS-FR-022 — Dashboard summary** *(Q11)*  
The dashboard shall display, at the top of a space's view, a summary line with the total number of testimonials for the space, and, if any have ratings, the average rating out of 5. `[Provisional]`

**SRS-FR-023 — Multiple spaces per coach** *(Q9)*  
The home page shall list all the coach's collection spaces. The coach can create a new space, and each space has its own public URL (`/s/<slug>`) and its own dashboard. `[Provisional]`

## 4. Data Requirements / Preliminary Data Model

**Status:** `[Provisional — verify]` for every field. This is the working v1 shape agreed during Q1–Q14; it must be revised after the course's data-modeling lessons. The full data-model file is in `DATA_MODEL.md` at the repo root (Q13).

There is **no** `User` / `Coach` entity in v1 because v1 has no login (Q2). If the course requirements add auth, a `User`/`Coach` table will be reintroduced and `TestimonialSpace.owner_id` will reference it.

### 4.1 Entity: TestimonialSpace `[Provisional]`
- `id` — primary key.
- `title` — required, set by the coach (Q1, FR-02).
- `custom_message` — required, set by the coach (Q1, FR-03).
- `slug` — required, **unique**. Used in the public URL `/s/<slug>` (Q10, FR-15). Generation strategy TBD (random vs. derived from title).
- `created_at`, `updated_at` — timestamps.

### 4.2 Entity: Testimonial `[Provisional]`
- `id` — primary key.
- `space_id` — foreign key to `TestimonialSpace.id`.
- `author_name` — required (Q7, FR-12). "Anonymous" fallback is **not** enabled in v1; revisit if the course allows anonymous submissions.
- `content` — required (Q7, FR-12). Length limit TBD.
- `rating` — nullable integer, allowed values `1`–`5` (Q4, FR-08). `null` means "no rating submitted."
- `created_at`, `updated_at` — timestamps.

### 4.3 Fields explicitly **not** in v1 `[Provisional]`
- `author_email` — not collected (Q7).
- `course_name`, `consent` — not collected unless the course requires them.

### 4.4 Relationships `[Provisional]`
- One coach may own **one or more** `TestimonialSpace` rows (Q9, FR-14).
- One `TestimonialSpace` may contain zero or more `Testimonial` rows.
- Each `Testimonial` belongs to exactly one `TestimonialSpace`.

## 5. Interface Requirements

### 5.1 Create Space Interface
Must provide fields for title and custom message, a create action, validation messages, and a success state with Copy and Visit actions.

### 5.2 Public Submission Interface
Must show the title and custom message, provide the required testimonial fields, display rating controls if required, and show validation and submission feedback.

### 5.3 Dashboard Interface
Must show the relevant collection space and its testimonials. Exact cards, counters, filters, navigation, and edit actions must match the verified course requirements.

### 5.4 Accessibility and Responsive Layout
- Controls must have understandable labels.
- Forms should provide visible validation feedback.
- Main flows should be usable on desktop and mobile screen sizes.
- Interactive elements should be keyboard accessible where supported by the chosen framework.

## 6. Non-Functional Requirements

**SRS-NFR-001 — Usability:** The main flows shall be understandable without special training.

**SRS-NFR-002 — Data integrity:** A testimonial shall reference a valid collection space.

**SRS-NFR-003 — Persistence:** Successfully submitted data shall survive page refresh and application restart when backed by the configured persistent store.

**SRS-NFR-004 — Security:** Server-side validation shall be applied to untrusted input; private management routes and data shall be protected if authentication is required.

**SRS-NFR-005 — Error handling:** The app shall communicate validation, not-found, and save failures clearly.

**SRS-NFR-006 — Maintainability:** Setup commands, required environment configuration, and project conventions shall be documented.

**SRS-NFR-007 — Testability:** The core journeys shall have repeatable manual or automated verification steps.

**SRS-NFR-008 — Compatibility:** Core journeys shall work in a current mainstream desktop browser and adapt to a mobile viewport.

## 7. Acceptance Tests (Initial)

1. Create a space with a valid title and custom message; confirm it is created.
2. Try to create a space with required information missing; verify clear validation feedback.
3. Use Copy and confirm the correct public URL is copied, or a documented fallback appears.
4. Use Visit and confirm the public page displays the correct title and custom message.
5. Submit a valid testimonial; confirm success and verify it appears in the dashboard.
6. Submit invalid data; confirm it is rejected with helpful feedback.
7. If rating is required, submit a rating and verify the saved value.
8. If edit is required, edit a testimonial and verify the saved change.
9. Try an invalid public URL and verify a not-found/unavailable state.
10. Verify a visitor cannot access private dashboard actions.
11. Restart the application and verify persisted data remains, if persistent storage is configured.

## 8. Project Verification and Delivery Requirements

- Verify every feature against an explicit plan and acceptance criteria.
- Keep a data model Markdown file or diagram in the repository. — *See `DATA_MODEL.md` at the repo root (Q13).*
- Maintain `README.md` with run instructions, completed/incomplete features, and the actual agentic tools used.
- Maintain `CLAUDE.md` with verified commands and project rules.
- Use at least two of: subagent, skill, hook, MCP server, or OpenSpec. *(Planned per Q12: Subagents + at least one Skill. `[Planned — not yet executed]`)*
- Complete at least one parallel task via Conductor or separate branches and merge cleanly. *(Planned per Q12: `feature/public-submission` + `feature/dashboard-list` → `main`. `[Planned — not yet executed]`)*
- Capture screenshots or a 2–5 minute recording of the working application.
- Write a 200–300 word reflection on what worked, what went wrong, how issues were fixed, and what would change next time.
- Do not claim a feature, test, tool, or merge succeeded until there is evidence.

**Tool accuracy rule (Q12):** Document tools actually used. Do not mark Subagents, Skills, parallel work, or any other technique as "used" in the docs until the use is genuine and verified. Items still in the plan stage are labelled `[Planned — not yet executed]`.

## 9. Unresolved Requirements — Must Confirm Before Full Implementation

The dedicated *Project Requirements* lesson has not been transcribed. Until it is, all v1 decisions in this document are `[Provisional]`. Specifically still open:

1. **Invalid / disabled public URL** — exact error/empty state required by the course (placeholder for v1: a clear not-found/unavailable page).
2. **Dashboard contents** — exact statistics, filters, sorting, and actions required by the course demo. (v1 plan per Q11: count + average rating + newest-first list with Edit button. No search/filter/sort in v1.)
3. **Additional must-have features** that may appear only in the dedicated *Project Requirements* lesson.
4. **Slug generation** — random vs. derived from the title (technical detail; revisit if the course shows a specific demo).
5. **Cross-coach privacy (SRS-FR-019)** — moot in v1 because there is no login. If the course adds auth, this becomes a real requirement again.
6. **Course-deliverable evidence** — recording/screenshots, 200–300 word reflection, exact contents of `CLAUDE.md` and `README.md` per the assignment brief.

> Items 1–6 of the original unresolved list (authentication, space count, visibility, rating, editing, “New Testimonial”, author fields, re-submission, storage, technology) have provisional answers recorded in **Section 0 — Provisional Decisions Log** and in **Section 11.1 of the PRD**. They will be promoted from `[Provisional]` to `Confirmed` only after the course's *Project Requirements* lesson has been checked.

## 10. Change Control

Before implementing a requirement that is still marked TBD/confirm:
1. Inspect the relevant course lesson or demo evidence.
2. Update this SRS and the PRD.
3. Ask the student to approve the change.
4. Implement and verify the smallest coherent feature.
