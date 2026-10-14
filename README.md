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



## Status

Project setup started. Provisional scope, stack, and workflow decisions are recorded in the documentation. **No application code has been written yet, no packages have been installed, and no branches have been created.** The course's full *Project Requirements* lesson has not been checked; all decisions in this repo are `[Provisional]` until verified.



## Documentation

| File | Purpose |
|---|---|
| `README.md` | This file. Project overview, planned features, planned stack, status. |
| `CLAUDE.md` | Project rules and commands for AI coding assistants working in this repo. |
| `PRD_Testimonial_Collection_Platform.md` | Product Requirements Document (Draft v0.2). |
| `SRS_Testimonial_Collection_Platform.md` | Software Requirements Specification (Draft v0.2). |
| `DATA_MODEL.md` | Provisional data model with Mermaid `erDiagram`. |



## Agentic Tools

To be documented after confirming which tools are actually used. Planned techniques are listed under **Planned Agentic Techniques** above; nothing is recorded as "used" yet.
