# Project Emmaus — Backend Architecture Proposal

**By:** Sunil Maharana  
**Date:** July 25, 2026

Hi Mike & Jody, I've gone through both your documents — the Developer Handoff Package and all 33 Design Decisions. I also walked through the live prototype at mikejody777.github.io/Project-Emmaus. Here's how I understand the platform and how I'd build the backend.

---

## How The Platform Works (The Full Flow)

### 1. Student Signs Up
- Student creates an account (name, email, password, gender)
- System automatically assigns a **same-gender mentor** using round-robin (DD-014, DD-016)
- That mentor stays with the student for the **entire course** (DD-017)
- Student is enrolled in "Freedom Through the Gospel" (40-day course)

### 2. Student Opens a Lesson
- Dashboard shows **one clear action** — the next lesson to work on (DD-027)
- Student reads the Scripture and teaching material
- Student answers the questions (true/false, multiple choice, fill-in-the-blank, open reflection)
- Answers **autosave** as they type — if they close the browser and come back, everything is still there

### 3. Student Submits the Lesson
- Student clicks "Submit"
- Lesson becomes **read-only** — can't edit anymore
- **📧 Email sent to mentor:** "Jody submitted Day 3"
- Dashboard now shows: "Awaiting your mentor's response"

### 4. Mentor Reviews the Submission
- Mentor sees the student's answers in the mentor tool (`mentor-view.html`)
- Mentor reads, prays, and writes personal responses to selected questions
- Mentor can **highlight specific words** in the student's answer and attach a note right there — this is the **Living Margin** (DD-026)
- Mentor clicks "Share Response"
- **📧 Email sent to student:** "Your mentor has replied to Day 3"

### 5. Student Reads Mentor's Reply
- Student returns to the lesson and sees the mentor's responses and Living Margin notes
- Student **must read** the mentor's reply before the next lesson unlocks
- Once they've read it → **next lesson unlocks** on the dashboard
- Student can also **reply back** to the mentor's response or to a specific margin note

### 6. Student Replies (Optional)
- If the student writes a reply → **📧 Email sent to mentor:** "Jody replied to your Day 3 response"
- If the mentor writes a follow-up → **📧 Email sent to student:** "Your mentor sent a follow-up"
- This back-and-forth can continue — it's a real conversation, not a one-time notification

### 7. Repeat for Every Lesson
- This cycle repeats for all 40 days: open → answer → submit → mentor reviews → student reads reply → next lesson unlocks
- The whole course is a one-lesson-at-a-time, mentor-gated journey (DD-027)

---

## Email Notifications (4 Triggers — Section 6)

> The Handoff Doc warns this is "easy to under-build." All 4 are required:

1. **Student submits** → Email the mentor
2. **Mentor replies** → Email the student  
3. **Student replies back** → Email the mentor
4. **Mentor follows up** → Email the student

All emails match the Academy's pastoral tone — not generic templates (DD-030).

---

## Mentor Assignment (How It Works)

When a new student signs up:
1. Filter mentors by **same gender** (DD-014)
2. Filter by **available** and **under their capacity** (DD-015)
3. Pick the mentor who was assigned a student **longest ago** (fair rotation — DD-016)
4. Assign them → this mentor stays for the whole course (DD-017)
5. If no mentor is available → queue the student, notify admin

Admin can reassign a student anytime with a reason (DD-018). The system keeps a private log.

---

## Database Schema

```mermaid
erDiagram
    users ||--o| mentor_profiles : "mentors have profile"
    users ||--o{ enrollments : "student enrolls"
    users ||--o{ enrollments : "mentor assigned"
    courses ||--o{ lessons : "has lessons"
    courses ||--o{ enrollments : "students enroll"
    enrollments ||--o{ lesson_progress : "tracks each lesson"
    lessons ||--o{ lesson_progress : "progress for"
    lesson_progress ||--o| mentor_responses : "mentor writes response"
    lesson_progress ||--o{ margin_notes : "Living Margin notes"
    lesson_progress ||--o{ student_replies : "student replies"
    enrollments ||--o{ mentor_assignment_log : "reassignment audit"
```

### Tables:

| Table | What It Stores |
|-------|---------------|
| `users` | All accounts — students, mentors, admins. Includes gender for mentor matching |
| `mentor_profiles` | Mentor's availability, capacity, and rotation tracking |
| `courses` | Course info (e.g. "Freedom Through the Gospel", 40 days) |
| `lessons` | Each lesson's questions and metadata — mirrors `EMMAUS_LESSONS` in `course-data.js` |
| `enrollments` | Which student is in which course, assigned to which mentor |
| `lesson_progress` | Per-student, per-lesson: draft answers, submitted answers, status |
| `mentor_responses` | Mentor's written responses to student's answers |
| `margin_notes` | Living Margin — highlighted text + mentor's annotation |
| `student_replies` | Student's replies to mentor responses and margin notes |
| `mentor_assignment_log` | Private audit trail for admin reassignments |
| `email_notifications` | Tracks every email sent (all 4 triggers) |

---

## What I'll Build (In Order)

1. **User accounts & auth** — registration, login, JWT tokens, 3 roles
2. **Database** — PostgreSQL with the schema above, replacing localStorage
3. **Mentor assignment** — gender-matched round-robin + admin tools
4. **Email notifications** — all 4 triggers with pastoral-tone templates
5. **API endpoints** — each localStorage key maps to a REST endpoint
6. **Frontend migration** — swap `localStorage.setItem()` calls with API calls. HTML/CSS stays untouched

---

## What I Understand About This Project

- The front-end is **done and beautiful** — I won't rebuild it, just connect it to real data
- Lessons will keep growing (5 now → 40 → eventually 30-50 courses) — my schema handles that
- Each lesson has its **own independent status** — no shared global status (that was an early bug)
- The Living Margin layout was **amended** from side-column to full-width expand-in-place (DD-026)
- `js/day1.js`, `js/platform.js`, `js/completion.js`, `js/reset-prototype.js` are **dead code** — I won't touch them
- The "Testing Only" button needs to be removed before launch
- Email is for **notifications only** — all mentoring stays inside the Academy (DD-019)
- This is a **ministry platform**, not just software — every design decision serves discipleship

**Tech stack:** Node.js + Express, PostgreSQL, Prisma ORM, JWT auth, SendGrid for email.

— Sunil
