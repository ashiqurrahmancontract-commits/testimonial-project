# Product Requirements Document (PRD)
## Testimonial Collection Platform

**Document status:** Draft v0.2 — provisional decisions (Q1–Q14) recorded. **Not yet verified** against the course's full *Project Requirements* lesson.
**Purpose:** Product direction for planning and validating the course project
**Important:** Every Q1–Q14 decision in this document is **provisional** and tagged `[Provisional — verify]`. None of them have been confirmed against the course's full requirements. Do not present them as confirmed course requirements.

---

## 0. Provisional Decisions Log (Q1–Q14)

These decisions were recorded during a planning interview on 2026-10-14. Each row is a working assumption only. They will be revised once the full *Project Requirements* lesson is checked.

| # | Decision | Provisional answer | Source |
|---|---|---|---|
| Q1 | Tech stack | Next.js (App Router) + TypeScript + Prisma + SQLite, local-only. Environment verified: Node v24.21.0, npm 11.19.0 on Windows. `[Provisional — verify]` | Q1 |
| Q2 | Coach authentication | No coach login in v1. Single local coach, no sign-in. `[Provisional — verify]` | Q2 |
| Q3 | Testimonial visibility | Saved testimonials appear in the coach dashboard immediately. No approval queue. `[Provisional — verify]` | Q3 |
| Q4 | Rating field | Optional 1–5 star rating. Shown if present, hidden if absent. `[Provisional — verify]` | Q4 |
| Q5 | Testimonial editing | Coach can edit any testimonial from the dashboard via an Edit button. Visitors cannot edit. `[Provisional — verify]` | Q5 |
| Q6 | "New Testimonial" action | "Submit Another Testimonial" button on the public page resets the form so the visitor can submit again. `[Provisional — verify]` | Q6 |
| Q7 | Required author fields | Name (required) + testimonial text (required). Rating optional (per Q4). No email. "Anonymous" fallback NOT enabled in v1. `[Provisional — verify]` | Q7 |
| Q8 | Re-submission | Unlimited submissions per space. No identity tracking, no cookies, no email verification, no per-visitor limit. `[Provisional — verify]` | Q8 |
| Q9 | Multiple spaces | Coach can create and manage multiple spaces; each has its own public URL and dashboard. `[Provisional — verify]` | Q9 |
| Q10 | Hosting / public URL | v1 runs locally at `http://localhost:3000`. Copy/Visit use the local URL with the space's slug. Deploy deferred unless course requires. `[Provisional — verify]` | Q10 |
| Q11 | Dashboard contents | Summary line ("X testimonials" + average rating ★/5 if any rated) + newest-first list with Edit button. No search/filter/sort in v1. `[Provisional — verify]` | Q11 |
| Q12 | Agentic techniques and parallel task | Planned: **Subagents** (real, specific task) + at least one **Skill** (real, recorded). Planned parallel task: two feature branches — *public submission page* and *dashboard list* — merged into `main` with integration test. **Not yet executed.** `[Provisional — verify]` | Q12 |
| Q13 | Data model file | `DATA_MODEL.md` at repo root, includes a Mermaid `erDiagram`. Entities: `TestimonialSpace` + `Testimonial` only (no User/Coach table in v1). `[Provisional — verify]` | Q13 |
| Q14 | Implementation order | Scaffold → schema → create-space flow → two parallel branches → merge + test → edit + Submit Another. Plan/Approve/Implement/Verify/Record every step. `[Provisional — verify]` | Q14 |

---

## 1. Product Summary

Build a web application that lets a coach create a shareable space for collecting testimonials about a course, coaching program, or learning experience. The coach configures a title and a custom message, shares the public link, and reviews the testimonials submitted by visitors from a dashboard.

The course assignment evaluates not only the working application but also the development process: planning, providing context to the coding agent, verifying results, using agentic techniques, and documenting gaps.

## 2. Problem Statement

Coaches need a simple way to ask learners for feedback and testimonials, collect responses in one place, and review them without manually gathering messages from multiple channels.

## 3. Goals

1. Allow a coach to create a testimonial collection space.
2. Let the coach set a title and custom instructions/message.
3. Provide a shareable public URL with **Copy** and **Visit** actions.
4. Let a visitor submit a testimonial and a rating, subject to confirmation of exact rating rules.
5. Let the coach view collected testimonials in a dashboard.
6. Support relevant testimonial actions shown in the course introduction, including editing a testimonial and starting a new testimonial, with permissions and exact behavior confirmed against the course requirements.
7. Demonstrate an agentic engineering workflow with a clear plan, implementation, verification, and documented gaps.

## 4. Users and Roles

### Coach / Space Owner
Creates and configures a collection space, shares its link, and manages or reviews submitted testimonials.

### Visitor / Testimonial Author
Opens a shared public link, reads the coach's message, and submits a testimonial and rating if the form requires one.

**Assumption to verify:** Whether visitors must sign in, can edit their own submissions later, or can submit more than once. (Provisional v1 answers: no sign-in per Q2; visitors cannot edit per Q5; unlimited submissions per Q8 — see Section 0 and Section 11.1.)

## 5. User Journeys

### Journey A — Create a collection space
1. Coach opens the application.
2. Coach starts creating a testimonial space.
3. Coach enters a title (example: “Would you recommend the course?”).
4. Coach enters a custom message (example: “Write your experience with the course and how it has helped you level up your AI game.”).
5. Coach creates the space.
6. Application confirms creation and provides **Copy** and **Visit** actions.

### Journey B — Share and submit a testimonial
1. Coach copies the public URL and shares it with learners.
2. Visitor opens the URL.
3. Visitor sees the space title and custom message.
4. Visitor completes the testimonial form, including a rating if required.
5. Visitor submits the form.
6. Application shows a clear success or error state.

### Journey C — Review and manage testimonials
1. Coach opens the dashboard or relevant space.
2. Coach sees the testimonials collected for the space.
3. Coach can use the available actions shown in the course, including editing a testimonial or starting a new testimonial, according to confirmed permissions and rules.
4. The dashboard updates after successful changes.

## 6. Functional Requirements

`[Provisional — verify]` tags below mean the requirement is a working assumption based on Q1–Q14 and the course introduction, not a confirmed course requirement.

| ID | Requirement | Priority | Status |
|---|---|---|---|
| FR-01 | Coach can create a testimonial collection space. | Must | `[Provisional — verify]` (Q9) |
| FR-02 | Coach can set a title for the space. | Must | `[Provisional — verify]` |
| FR-03 | Coach can set a custom message/instruction. | Must | `[Provisional — verify]` |
| FR-04 | Successful creation gives clear confirmation. | Must | `[Provisional — verify]` |
| FR-05 | App provides Copy and Visit actions for the space. | Must | `[Provisional — verify]` |
| FR-06 | A visitor can open the public collection page. | Must | `[Provisional — verify]` |
| FR-07 | A visitor can submit a testimonial. | Must | `[Provisional — verify]` |
| FR-08 | The form accepts an optional 1–5 star rating. | Must | `[Provisional — verify]` (Q4) |
| FR-09 | Coach can view collected testimonials in a dashboard. | Must | `[Provisional — verify]` |
| FR-10 | Coach can edit any testimonial from the dashboard (text and rating). | Must | `[Provisional — verify]` (Q5) |
| FR-11 | The public page offers a "Submit Another Testimonial" action that resets the form. | Must | `[Provisional — verify]` (Q6) |
| FR-12 | The submission form requires author name and testimonial text. Rating is optional. No email field. | Must | `[Provisional — verify]` (Q7, Q4) |
| FR-13 | Unlimited submissions per space; no identity tracking. | Must | `[Provisional — verify]` (Q8) |
| FR-14 | Coach can create and manage multiple spaces; each has its own public URL. | Must | `[Provisional — verify]` (Q9) |
| FR-15 | Public URL is the local URL `http://localhost:3000/s/<slug>`. | Must | `[Provisional — verify]` (Q10) |
| FR-16 | Dashboard shows a summary line (count + average rating if any rated) and a newest-first list of testimonials with an Edit button. No search/filter/sort in v1. | Must | `[Provisional — verify]` (Q11) |
| FR-17 | Validation and useful success/error messages are shown. | Must | `[Provisional — verify]` |
| FR-18 | Data remains available after refresh/restart using the configured persistent store (SQLite via Prisma). | Must | `[Provisional — verify]` (Q1) |

## 7. Non-Functional Requirements

- **Usability:** Forms and actions should be understandable to a first-time user.
- **Reliability:** Invalid submissions should not be silently accepted; failures should show helpful messages.
- **Data integrity:** A testimonial should belong to the correct collection space.
- **Privacy:** Only authorized users should manage private/dashboard data. Public-page exposure must be intentional.
- **Maintainability:** Keep code organized and document setup and commands.
- **Responsive layout:** Main create, submit, and dashboard flows should work on common desktop and mobile viewport sizes.
- **Verifiability:** Include repeatable checks for key user journeys.

## 8. Success Criteria / Acceptance Summary

The project is ready for a course demo when:
- A coach can create a space with a title and custom message.
- The app confirms creation and offers working Copy and Visit actions.
- The public page displays the configured content.
- A visitor can submit a valid testimonial and sees a success state.
- A rating can be submitted if it is part of the confirmed requirements.
- The coach can see submitted testimonials in the dashboard.
- Required edit/new-testimonial actions work according to the confirmed rules.
- Core validation/error states are checked.
- README explains how to run the app, which features are done/undone, and which agentic tools were actually used.
- Evidence is captured for the submission.

## 9. Development Workflow Requirements

For each meaningful feature:
1. **Plan:** Ask the coding agent to inspect context and propose a small plan.
2. **Approve:** Review the plan before implementation.
3. **Implement:** Change only the agreed scope.
4. **Verify:** Run the app/tests and compare the result with the requirement.
5. **Record:** Note results, gaps, and follow-up tasks.

The course submission also asks for:
- A `CLAUDE.md` file containing project commands and rules.
- A saved data model (Markdown or diagram). — *See `DATA_MODEL.md` at repo root (Q13).*
- At least two agentic techniques selected from subagents, skills, hooks, MCP, or OpenSpec.
- At least one parallel task using Conductor or separate branches, followed by a clean merge.
- A working app check, screenshots or a 2–5 minute recording, and a 200–300 word reflection.

### 9.1 Planned Agentic Techniques (Q12)

`[Planned — not yet executed]` — Do **not** mark these as used until evidence is captured.

- **Subagents:** A real, specific task (e.g., checking Next.js + Prisma setup, or reviewing a feature) will be dispatched to a sub-agent and the outcome recorded.
- **Skills:** At least one real skill will be used for a real development task; the skill name and what it helped accomplish will be recorded.

### 9.2 Planned Parallel Task (Q12)

`[Planned — not yet executed]` — Do **not** mark this as completed until the merge is verified.

- **Two feature branches**, developed in parallel:
  - `feature/public-submission` — the public testimonial submission page.
  - `feature/dashboard-list` — the coach dashboard list of testimonials.
- Both branches merge into `main` with no conflicts; the merged app is integration-tested.
- Evidence: branch names, commit history, merge result, and verification log are saved for the course submission.

**Tool accuracy rule:** Document tools actually used. Do not claim Claude Code, an MCP server, a hook, a subagent, a skill, or parallel work unless it was genuinely used and verified. If a planned technique has not yet been used, label it `[Planned — not yet executed]`.

## 10. Out of Scope Until Confirmed

Do not implement these without evidence from the full requirements:
- Payments, subscriptions, or billing.
- Email notifications.
- Social-media integrations.
- Public testimonials directory or search.
- Moderation/approval workflow.
- Multiple coach organizations/tenants.
- Analytics beyond any rating or counts shown in the course.
- File/image/video uploads by testimonial authors.
- Authentication method and password-reset flows.

## 11. Open Questions to Resolve from the Course Requirements

`[Provisional]` items below are provisional answers recorded during the Q1–Q14 interview. They are **not** confirmed by the course yet. The course's full *Project Requirements* lesson has not been transcribed.

### 11.1 Resolved (provisional, pending course confirmation)

| Question | Provisional answer | Source |
|---|---|---|
| Coach login required? | No in v1. | Q2 |
| Multiple spaces per coach? | Yes. | Q9 |
| Approval queue? | No — immediate visibility in dashboard. | Q3 |
| Rating scale? | Optional 1–5 stars. | Q4 |
| Who edits? | Coach edits from dashboard; visitors cannot edit. | Q5 |
| “New Testimonial” meaning? | “Submit Another Testimonial” button on public page. | Q6 |
| Multiple submissions per visitor? | Unlimited; no identity tracking. | Q8 |
| Required fields? | Name + content required; rating optional; no email. | Q7 |
| Database / framework? | Next.js + TypeScript + Prisma + SQLite, local-only. | Q1, Q10 |

### 11.2 Still open

- What happens when a public URL is invalid or a space is disabled? *(not yet answered; placeholder behaviour for v1 will be a clear not-found/unavailable page.)*
- Which specific dashboard cards, filters, counts, or actions appear in the course demo? *(v1 plan: just count + average + newest-first list with Edit — Q11. The course demo may differ.)*
- Are there additional must-have requirements in the dedicated *Project Requirements* lesson? *(lesson content not yet transcribed.)*

## 12. Assumptions and Risks

- The description is based on the student's recollection of the introduction, not a full requirements transcript.
- “Dashboard,” “rating,” “edit testimonial,” and “new testimonial” are visible in the introduction, but exact rules and permissions are not yet confirmed.
- Framework, database, authentication, and hosting are **selected provisionally** (Q1, Q2, Q10) — Next.js + TypeScript + Prisma + SQLite, local-only, no coach login. They remain `[Provisional]` until the course's *Project Requirements* lesson is checked. See Section 0 and Section 11.1.
- The project should stay small enough to complete and verify within the course assignment.
