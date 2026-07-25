# Project Emmaus — Backend Architecture Proposal

> **Author:** Sunil Maharana  
> **Date:** July 25, 2026  
> **Purpose:** This document proposes the complete backend architecture for Setting Captives Free Academy. It covers database design, platform flow, mentor assignment logic, email notification system, and API migration strategy — all mapped directly to the Design Decisions Register (DD-001 through DD-033) and the Developer Handoff Package.

---

## Table of Contents

1. [Database Schema (ER Diagram)](#1-database-schema)
2. [Student ↔ Mentor Interaction Flow](#2-student--mentor-interaction-flow)
3. [Per-Lesson Status Lifecycle](#3-per-lesson-status-lifecycle)
4. [Mentor Assignment Algorithm (DD-014 → DD-017)](#4-mentor-assignment-algorithm)
5. [Email Notification System (DD-030, Section 6)](#5-email-notification-system)
6. [localStorage → API Migration Map](#6-localstorage--api-migration-map)
7. [Admin Reassignment Flow (DD-018)](#7-admin-reassignment-flow)
8. [Tech Stack](#8-tech-stack)

---

## 1. Database Schema

### ER Diagram

```mermaid
erDiagram
    users ||--o| mentor_profiles : "1:1 (mentors only)"
    users ||--o{ enrollments : "enrolls as student"
    users ||--o{ enrollments : "assigned as mentor"
    courses ||--o{ lessons : "contains (1:N)"
    courses ||--o{ enrollments : "students enroll in"
    enrollments ||--o{ lesson_progress : "tracks per lesson"
    lessons ||--o{ lesson_progress : "progress for"
    lesson_progress ||--o| mentor_responses : "1:1 response"
    lesson_progress ||--o{ margin_notes : "1:N Living Margin"
    lesson_progress ||--o{ student_replies : "1:N replies"
    lesson_progress ||--o{ email_notifications : "triggers"
    enrollments ||--o{ mentor_assignment_log : "audit trail"
```

### Table Details

#### `users`
| Column | Type | Notes |
|--------|------|-------|
| `id` | UUID (PK) | |
| `email` | VARCHAR (unique) | |
| `password_hash` | VARCHAR | bcrypt hashed |
| `role` | ENUM (student, mentor, admin) | |
| `first_name` | VARCHAR | |
| `last_name` | VARCHAR | |
| `gender` | ENUM (male, female) | **DD-014** — required for gender-matched assignment |
| `avatar_initials` | VARCHAR | Auto-generated, e.g. "JC" for Jody Cleveland |
| `is_active` | BOOLEAN | |
| `created_at` | TIMESTAMP | |
| `updated_at` | TIMESTAMP | |

---

#### `mentor_profiles`
| Column | Type | Notes |
|--------|------|-------|
| `id` | UUID (PK) | |
| `user_id` | FK → users | One-to-one with users where role=MENTOR |
| `is_available` | BOOLEAN | **DD-015** — mentor controls their own availability |
| `max_capacity` | INTEGER | **DD-015** — mentor sets how many students they can handle |
| `current_student_count` | INTEGER | Tracks active student count |
| `last_assigned_at` | TIMESTAMP | **DD-016** — used for fair round-robin rotation |

---

#### `courses`
| Column | Type | Notes |
|--------|------|-------|
| `id` | VARCHAR (PK) | e.g. `'freedom-through-the-gospel'` — matches `EMMAUS_COURSE_ID` in `course-data.js` |
| `title` | VARCHAR | e.g. `'40-Day Journey Into Gospel Growth and Freedom'` |
| `total_days` | INTEGER | e.g. `40` |
| `is_active` | BOOLEAN | |

---

#### `lessons`
> Mirrors the `EMMAUS_LESSONS` array in `js/course-data.js`. Adding a new lesson = inserting one row.

| Column | Type | Notes |
|--------|------|-------|
| `id` | UUID (PK) | |
| `course_id` | FK → courses | |
| `lesson_key` | VARCHAR | e.g. `'introduction'`, `'day1'`, `'day4'` — same IDs as `course-data.js` |
| `order` | INTEGER | e.g. 0, 1, 2, 3... — matches `order` field in `EMMAUS_LESSONS` |
| `label` | VARCHAR | e.g. `'Day 1'` |
| `title` | VARCHAR | e.g. `'The Gospel Is Good News, Not Good Advice'` |
| `href` | VARCHAR | e.g. `'day1.html'` |
| `questions` | JSONB | Array of `{id, kind, prompt, choices?}` — same shape as `course-data.js` |
| `respond_to` | JSONB | Which question IDs the mentor responds to |
| `respond_labels` | JSONB | Labels for each response |
| `suggested_scripture` | JSONB | Optional, as in Day 3 |
| `is_stub` | BOOLEAN | `true` for unwritten days (e.g. Day 5+) |

**Unique constraints:** `(course_id, lesson_key)` and `(course_id, order)` — no duplicate lessons.

---

#### `enrollments` — DD-017
> One continuing mentor relationship per student per course.

| Column | Type | Notes |
|--------|------|-------|
| `id` | UUID (PK) | |
| `student_id` | FK → users | |
| `course_id` | FK → courses | |
| `mentor_id` | FK → users | **DD-017** — same mentor for entire course |
| `enrolled_at` | TIMESTAMP | |
| `completed_at` | TIMESTAMP (nullable) | Set when student finishes all 40 days |
| `orientation_complete` | BOOLEAN | Maps to `project-emmaus-path-orientation-complete-v1` localStorage key |
| `status` | ENUM (active, completed, withdrawn) | |

**Unique constraint:** `(student_id, course_id)` — one enrollment per student per course.

---

#### `lesson_progress`
> Replaces ALL per-lesson localStorage keys from `emmausKeys()` function. One row per student per lesson.

| Column | Type | Notes |
|--------|------|-------|
| `id` | UUID (PK) | |
| `enrollment_id` | FK → enrollments | |
| `lesson_id` | FK → lessons | |
| `status` | ENUM | `not-started → in-progress → submitted → mentor-replied → completed` — maps directly to `EMMAUS_STATUS` |
| `draft_data` | JSONB | Replaces `emmausKeys().draft` — autosaved answers |
| `submitted_data` | JSONB | Replaces `emmausKeys().submission` — final submitted answers |
| `submitted_at` | TIMESTAMP (nullable) | When student clicked "Submit" |
| `mentor_read_at` | TIMESTAMP (nullable) | When mentor first opened the submission |
| `completed_at` | TIMESTAMP (nullable) | When student read mentor's reply → next lesson unlocks |

**Unique constraint:** `(enrollment_id, lesson_id)` — one progress row per lesson per student.

---

#### `mentor_responses`
> Replaces `emmausKeys().mentorResponse` and `emmausKeys().mentorDraft`.

| Column | Type | Notes |
|--------|------|-------|
| `id` | UUID (PK) | |
| `lesson_progress_id` | FK → lesson_progress (unique) | One-to-one with lesson_progress |
| `mentor_id` | FK → users | |
| `responses` | JSONB | Per-question mentor responses |
| `private_observation` | TEXT | **DD-020** — private mentor workspace, never shown to student |
| `ai_summary` | TEXT | **DD-011** — AI-generated summary of student's answers |
| `is_published` | BOOLEAN | `false` = draft, `true` = shared with student |
| `published_at` | TIMESTAMP (nullable) | When mentor clicked "Share Response" |

---

#### `margin_notes` — Living Margin (DD-004, DD-022, DD-026)
> The signature feature. Replaces `emmausKeys().interactions`.

| Column | Type | Notes |
|--------|------|-------|
| `id` | UUID (PK) | |
| `lesson_progress_id` | FK → lesson_progress | |
| `mentor_id` | FK → users | |
| `question_id` | VARCHAR | e.g. `'q2'` |
| `passage_id` | VARCHAR | e.g. `'day1-q2'` — matches `passageIdFor()` in `mentor.js` |
| `highlighted_text` | TEXT | **DD-022** — the exact words the mentor selected |
| `start_offset` | INTEGER | Character offset in the student's answer |
| `end_offset` | INTEGER | |
| `note_text` | TEXT | The mentor's annotation |

---

#### `student_replies` — DD-024, DD-025
> Students can reply to mentor responses AND individual Living Margin notes.

| Column | Type | Notes |
|--------|------|-------|
| `id` | UUID (PK) | |
| `lesson_progress_id` | FK → lesson_progress | |
| `student_id` | FK → users | |
| `reply_type` | ENUM (response, margin) | `response` = reply to whole-question response, `margin` = reply to a margin note |
| `target_id` | VARCHAR | Response number (e.g. `"1"`) or `margin_note.id` |
| `reply_text` | TEXT | **DD-025** — permanent part of discipleship history |

---

#### `mentor_assignment_log` — DD-018
> Private audit trail for admin reassignments.

| Column | Type | Notes |
|--------|------|-------|
| `id` | UUID (PK) | |
| `enrollment_id` | FK → enrollments | |
| `previous_mentor_id` | FK → users (nullable) | `null` for initial assignment |
| `new_mentor_id` | FK → users | |
| `reason` | TEXT | Admin's reason for the change |
| `changed_by` | FK → users | The admin who made the change |
| `created_at` | TIMESTAMP | |

---

#### `email_notifications` — DD-019, DD-030
> Tracks every email sent. DD-019: email is notification only, discipleship stays inside the Academy.

| Column | Type | Notes |
|--------|------|-------|
| `id` | UUID (PK) | |
| `recipient_id` | FK → users | |
| `trigger` | ENUM | `lesson_submitted`, `mentor_replied`, `student_replied`, `mentor_followup` |
| `lesson_progress_id` | FK → lesson_progress | |
| `email_template` | VARCHAR | Which template was used |
| `sent_at` | TIMESTAMP (nullable) | |
| `status` | ENUM (pending, sent, failed) | |

---

## 2. Student ↔ Mentor Interaction Flow

This is the core loop that repeats for every lesson (Introduction, Day 1, Day 2, ... Day 40):

```mermaid
sequenceDiagram
    participant S as 👩 Student
    participant API as 🖥️ Backend API
    participant DB as 🗄️ PostgreSQL
    participant M as 👨‍🏫 Mentor
    participant Email as 📧 Email Service

    Note over S: Step 1 — Student opens lesson
    S->>API: GET /api/lessons/{lessonId}
    API->>DB: Read lesson content + draft_data
    DB-->>API: Lesson data + saved draft (if any)
    API-->>S: Render lesson with restored answers

    Note over S: Step 2 — Autosave while working
    S->>API: PUT /api/lessons/{lessonId}/draft
    API->>DB: Update draft_data (JSONB)
    Note right of DB: status = 'in-progress'

    Note over S: Step 3 — Student submits lesson
    S->>API: POST /api/lessons/{lessonId}/submit
    API->>DB: Move draft_data → submitted_data
    Note right of DB: status = 'submitted'
    API->>Email: 📧 Trigger 1 → Notify MENTOR
    Email-->>M: "Jody submitted Day 3"
    API-->>S: Lesson locked (read-only)

    Note over M: Step 4 — Mentor reviews submission
    M->>API: GET /api/mentor/lessons/{lessonId}
    API->>DB: Read submitted_data
    DB-->>API: Student's answers
    API-->>M: Render in mentor-view.html

    Note over M: Step 5 — Mentor writes response + Living Margin notes
    M->>API: POST /api/mentor/lessons/{lessonId}/respond
    API->>DB: Save mentor_responses + margin_notes
    Note right of DB: status = 'mentor-replied'
    API->>Email: 📧 Trigger 2 → Notify STUDENT
    Email-->>S: "Your mentor has replied to Day 3"

    Note over S: Step 6 — Student reads mentor's reply
    S->>API: POST /api/lessons/{lessonId}/acknowledge
    API->>DB: completed_at = now()
    Note right of DB: status = 'completed' → Next lesson unlocks!

    Note over S: Step 7 — Student replies (optional)
    S->>API: POST /api/lessons/{lessonId}/reply
    API->>DB: Save student_reply
    API->>Email: 📧 Trigger 3 → Notify MENTOR
    Email-->>M: "Jody replied to your Day 3 response"

    Note over M: Step 8 — Mentor follow-up (optional)
    M->>API: POST /api/mentor/lessons/{lessonId}/followup
    API->>DB: Save follow-up response
    API->>Email: 📧 Trigger 4 → Notify STUDENT
    Email-->>S: "Your mentor sent a follow-up on Day 3"
```

### Key Rules:
- **Next lesson is LOCKED** until the student reads the mentor's reply (DD-027)
- **Per-lesson status is independent** — each lesson has its own lifecycle, never a shared global status (Section 3, Handoff Doc)
- **Student can reply to both** whole-response answers AND individual Living Margin notes (DD-024)
- **All interactions are permanent** — they become part of the student's discipleship history (DD-025)

---

## 3. Per-Lesson Status Lifecycle

Maps directly to `EMMAUS_STATUS` in `course-data.js` (lines 342-347):

```mermaid
stateDiagram-v2
    [*] --> not_started: Lesson exists but student hasn't opened it
    not_started --> in_progress: Student opens lesson / starts answering
    in_progress --> submitted: Student clicks "Submit Lesson"
    submitted --> mentor_replied: Mentor shares response
    mentor_replied --> completed: Student reads mentor's reply
    completed --> [*]: Next lesson unlocks

    note right of submitted: 📧 Email mentor\nLesson becomes read-only
    note right of mentor_replied: 📧 Email student
    note right of completed: Dashboard shows\nnext lesson card
```

> ⚠️ **Critical from Section 3:** Each lesson tracks its own status independently. A shared/global status approach was an early bug that was fixed. Do NOT reintroduce it.

---

## 4. Mentor Assignment Algorithm

Implements DD-014, DD-015, DD-016, DD-017:

```mermaid
flowchart LR
    A[🆕 New student enrolls] --> B{Filter by GENDER\nDD-014}
    B --> C{Filter AVAILABLE\n+ under CAPACITY\nDD-015}
    C --> D{ROUND-ROBIN sort\nby last_assigned_at\nDD-016}
    D --> E[✅ ASSIGN top mentor\nCreate enrollment\nDD-017]
    E --> F[📋 Log assignment\nDD-018 audit]

    C -- No mentor available --> G[⏳ Queue student\nNotify admin]
```

### Algorithm Steps:
1. **Gender match (DD-014):** `WHERE mentor.gender = student.gender`
2. **Available + under capacity (DD-015):** `WHERE is_available = true AND current_student_count < max_capacity`
3. **Fair rotation (DD-016):** `ORDER BY last_assigned_at ASC NULLS FIRST` — mentor who was assigned longest ago goes first
4. **Assign top result (DD-017):** Create enrollment with `mentor_id` — this mentor stays for the **entire course**
5. **Log it (DD-018):** Insert into `mentor_assignment_log` for audit trail
6. **If no mentor available:** Queue the student and alert admin

---

## 5. Email Notification System

> ⚠️ Section 6 of the Handoff Doc explicitly warns: **"Easy to under-build."** All 4 triggers are required, not just the first two.

```mermaid
flowchart TB
    subgraph "📧 Trigger 1"
        T1[Student submits lesson] --> E1[Email → MENTOR]
    end
    subgraph "📧 Trigger 2"
        T2[Mentor shares response] --> E2[Email → STUDENT]
    end
    subgraph "📧 Trigger 3"
        T3[Student replies to response OR margin note] --> E3[Email → MENTOR]
    end
    subgraph "📧 Trigger 4"
        T4[Mentor sends follow-up] --> E4[Email → STUDENT]
    end

    style T1 fill:#d3f9d8,stroke:#2b8a3e
    style T2 fill:#d0ebff,stroke:#1864ab
    style T3 fill:#f3d9fa,stroke:#862e9c
    style T4 fill:#ffe3e3,stroke:#c92a2a
```

### Email Rules:
- **DD-019:** Email is notification only — all mentoring conversations happen INSIDE the Academy, never in email
- **DD-030:** Every email must match the Academy's pastoral tone and visual identity — not generic transactional templates
- The existing `emails/student-lesson-copy.html` template shows the design language to follow (SCF branding, Georgia font, gold accents, warm pastoral copy)

---

## 6. localStorage → API Migration Map

The existing `emmausKeys()` function in `course-data.js` (line 317) generates these localStorage keys. Each maps to a specific database column:

| Current localStorage Key | Replaces With | DB Table.Column |
|---|---|---|
| `emmausKeys().draft` | `PUT /api/lessons/:id/draft` | `lesson_progress.draft_data` |
| `emmausKeys().submission` | `POST /api/lessons/:id/submit` | `lesson_progress.submitted_data` |
| `emmausKeys().status` | Auto-managed by API | `lesson_progress.status` |
| `emmausKeys().mentorResponse` | `GET /api/lessons/:id/mentor-response` | `mentor_responses.responses` |
| `emmausKeys().mentorDraft` | `PUT /api/mentor/lessons/:id/draft` | `mentor_responses` (is_published=false) |
| `emmausKeys().interactions` | `GET/POST /api/lessons/:id/margin-notes` | `margin_notes` table |
| `emmausKeys().studentReply` | `POST /api/lessons/:id/reply` | `student_replies` table |
| Orientation flag | `PUT /api/enrollments/orientation` | `enrollments.orientation_complete` |

### Migration approach:
- Create a thin `js/api-client.js` that mirrors the localStorage interface
- Swap localStorage calls in each lesson's inline `<script>` with API calls
- Existing front-end HTML/CSS stays **completely untouched** — only the JS data layer changes

---

## 7. Admin Reassignment Flow

DD-018: Authorized administrators may reassign a student when pastoral care, availability, or other circumstances require it.

```mermaid
sequenceDiagram
    participant Admin as 👨‍💼 Admin
    participant API as 🖥️ Backend
    participant DB as 🗄️ Database

    Admin->>API: POST /api/admin/reassign
    Note right of Admin: {enrollmentId, newMentorId, reason}
    API->>DB: Update enrollments.mentor_id
    API->>DB: Decrement old mentor's student_count
    API->>DB: Increment new mentor's student_count
    API->>DB: Insert mentor_assignment_log
    Note right of DB: Private audit record with reason
    API-->>Admin: ✅ Reassignment complete
```

---

## 8. Tech Stack

| Layer | Technology | Why |
|---|---|---|
| **Frontend** | Keep existing HTML/CSS/vanilla JS | Client's design is polished — don't rebuild it. Just swap localStorage for API calls |
| **Backend** | Node.js + Express | REST API, simple and fast |
| **Database** | PostgreSQL | Relational data, JSONB for flexible question/answer storage |
| **ORM** | Prisma | Type-safe, clean migrations, great with PostgreSQL |
| **Auth** | JWT + bcrypt | Simple token auth, 3 roles (student/mentor/admin) |
| **Email** | Nodemailer + SendGrid | Reliable delivery, HTML templates matching pastoral tone |
| **Hosting** | Railway / Render | Easy deploy, affordable |

---

## How This Handles Growth

The Handoff Doc (Section 9) says lessons will keep growing (5 now → 40 → multi-course). This schema handles that:

- **Adding a lesson** = inserting one row in `lessons` table (same as adding one object to `EMMAUS_LESSONS`)
- **Adding a course** = inserting one row in `courses` + its lessons (mirrors the `EMMAUS_COURSE_ID` namespacing)
- **30-50 future courses** = same schema, no structural changes needed
- **No hardcoded lesson counts anywhere**

---

> This architecture is designed to be the **thinnest possible backend** that replaces localStorage with real multi-user infrastructure, while preserving every design decision in the Register and every front-end interaction already built in the prototype.
