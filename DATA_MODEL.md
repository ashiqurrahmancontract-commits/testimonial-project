# Data Model — Testimonial Collection Platform

**Document status:** Provisional v0.1 — based on Q1–Q14 (planning interview, 2026-10-14). **Not yet verified** against the course's data-modeling lessons or the full *Project Requirements* lesson.

Every field below is tagged `[Provisional]`. The model will be revised after the course's data-modeling lesson has been checked.

---

## 1. Entities `[Provisional]`

### 1.1 `TestimonialSpace` `[Provisional]`

A single collection space created by the coach. Holds the title and custom message shown to visitors, and owns a set of testimonials.

| Field | Type | Nullable | Notes |
|---|---|---|---|
| `id` | integer / string (DB-assigned) | no | Primary key. |
| `title` | string | no | Required. Set by the coach (Q1, FR-02). |
| `custom_message` | string (text) | no | Required. Set by the coach (Q1, FR-03). |
| `slug` | string | no | **Unique.** Used in the public URL `/s/<slug>` (Q10, FR-15). Generation strategy TBD (random vs. derived from title). |
| `created_at` | timestamp | no | Set on create. |
| `updated_at` | timestamp | no | Set on create and on every update. |

### 1.2 `Testimonial` `[Provisional]`

A single testimonial submitted by a visitor for a given space.

| Field | Type | Nullable | Notes |
|---|---|---|---|
| `id` | integer / string (DB-assigned) | no | Primary key. |
| `space_id` | foreign key → `TestimonialSpace.id` | no | Each testimonial belongs to exactly one space. |
| `author_name` | string | no | Required (Q7, FR-12). "Anonymous" fallback is **not** enabled in v1. |
| `content` | string (text) | no | Required (Q7, FR-12). Length limit TBD. |
| `rating` | integer (1–5) | **yes** | Optional 1–5 star rating (Q4, FR-08). `null` means "no rating submitted." |
| `created_at` | timestamp | no | Set on create. |
| `updated_at` | timestamp | no | Set on create and on every coach edit (Q5, FR-10). |

### 1.3 Entities explicitly **not** in v1 `[Provisional]`

- `User` / `Coach` — not present in v1 because there is no login (Q2, SRS-FR-019). If the course requirements add auth, this entity will be reintroduced and `TestimonialSpace.owner_id` will reference it.
- `author_email`, `course_name`, `consent` — not collected unless the course requires them.

---

## 2. Relationships `[Provisional]`

- One coach (implicit in v1, no table) may own **one or more** `TestimonialSpace` rows.
- One `TestimonialSpace` may contain **zero or more** `Testimonial` rows.
- Each `Testimonial` belongs to **exactly one** `TestimonialSpace`.

---

## 3. Diagram `[Provisional]`

```mermaid
erDiagram
    TESTIMONIAL_SPACE ||--o{ TESTIMONIAL : "has many"
    TESTIMONIAL_SPACE {
        int id PK
        string title
        text custom_message
        string slug UK
        datetime created_at
        datetime updated_at
    }
    TESTIMONIAL {
        int id PK
        int space_id FK
        string author_name
        text content
        int rating "nullable 1-5"
        datetime created_at
        datetime updated_at
    }
```

---

## 4. Open questions for the data-modeling lesson

These are technical details to confirm with the course's data-modeling lessons before locking the schema:

1. **Slug generation** — random opaque string vs. derived from the title (with collision handling).
2. **Length limits** — `title`, `custom_message`, `author_name`, `content` maximum lengths.
3. **Rating range** — confirmed 1–5 in v1, but the course may require a different scale.
4. **Anonymous submissions** — current v1 requires `author_name`; revisit if the course allows anonymous entries (would change `author_name` to nullable and add a UI fallback to "Anonymous").
5. **Cascade rules** — on space deletion, should its testimonials be deleted (`CASCADE`) or preserved (`RESTRICT` / null the FK)? v1 default: `CASCADE` because there is no archival UI.
6. **Timestamps** — store as UTC; format display in the user's locale at the UI layer.
