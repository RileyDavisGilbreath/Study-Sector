# Study Sector — ERD (as implemented)

Conceptual model of what the static demo already has: seed (`STUDY_SECTOR`) + `sessionStorage` writes. No invented backend tables beyond what’s implied by the site.

**Chen notation (one-page diagram with attribute ovals):** [`erd-chen-full.png`](./erd-chen-full.png) · [`erd-chen.md`](./erd-chen.md)

```mermaid
erDiagram
  STUDENT ||--o{ ENROLLMENT : "classes[]"
  COURSE ||--o{ ENROLLMENT : "roster"
  STUDENT ||--o{ SESSION : "publishes (maker)"
  COURSE ||--o{ SESSION : "course"
  LOCATION ||--o{ SESSION : "where"
  STUDENT ||--o{ RSVP : "rsvps"
  SESSION ||--o{ RSVP : "attendees"
  STUDENT ||--o{ REPORT : "reports"
  SESSION ||--o{ REPORT : "flagged"
  STUDENT ||--o| SCHEDULE_SHARE : "uploads / enters"
  SCHEDULE_SHARE ||--o{ FREE_BUSY_BLOCK : "free or busy"

  STUDENT {
    string email PK "crimson.ua.edu"
    string now "demo clock (seed only)"
  }

  COURSE {
    string code PK "e.g. CH 101"
  }

  ENROLLMENT {
    string student_email FK
    string course_code FK
  }

  LOCATION {
    string name PK "PUBLISH_LOCATIONS"
  }

  SESSION {
    string id PK
    string name
    string kind "Official | Student-run"
    string format "Overview | Drop-in | null"
    string course_code FK
    string when "display + parseable interval"
    string location_name FK
    string topic_outline
    string maker_email FK "null if Official"
    boolean schedule_sample
    string updated_at
    int baseline_signups "seed.signups[id]"
  }

  RSVP {
    string student_email FK
    string session_id FK
  }

  REPORT {
    string student_email FK
    string session_id FK
  }

  SCHEDULE_SHARE {
    string student_email FK
    string mode "photo | manual"
    boolean has_photo
  }

  FREE_BUSY_BLOCK {
    string schedule_id FK
    string label "Free | Busy"
    string day
    string start_time
    string end_time
  }
```

## Storage map (demo → entities)

| Site source | Entity / note |
| --- | --- |
| `seed.email` | `STUDENT` (single signed-in demo user) |
| `seed.classes` | `ENROLLMENT` rows for that student |
| `seed.sessions[]` | `SESSION` (+ embedded `course`, `where`, `makerEmail`) |
| `seed.signups` | denormalized `SESSION.baseline_signups` (UI count = baseline + own RSVP) |
| `PUBLISH_LOCATIONS` | `LOCATION` catalog; conflict check vs overlapping `SESSION.when` |
| `sessionStorage study-sector.appended` | extra `SESSION` rows (Student-run publishes) |
| `sessionStorage study-sector.rsvps` | `RSVP` id list for signed-in student |
| `sessionStorage study-sector.reports` | `REPORT` id list (Attended-only, after start) |
| `sessionStorage study-sector.schedule` | `SCHEDULE_SHARE` (`mode`, `hasPhoto`, optional manual free window) |
| `DEMO_FREEBUSY` | static `FREE_BUSY_BLOCK` set for photo mode (not per-user persisted) |

## What’s *not* a table here

- Honor-code checkbox — publish gate only, not stored
- CWID / name / class locations — consent copy says they are **not** kept
- Search filters / Ask text — request params, not durable data
- Toast / UI chrome

---

# Relational schema (SQL)

Same scope as the ERD. Postgres-style DDL; `when` from the demo is split into `starts_at` / `ends_at` (the site still *displays* a weekday string derived from those).

```sql
-- Catalog
CREATE TABLE student (
  email        TEXT PRIMARY KEY
               CHECK (email ~* '@crimson\.ua\.edu$')
);

CREATE TABLE course (
  code         TEXT PRIMARY KEY   -- e.g. 'CH 101'
);

CREATE TABLE location (
  name         TEXT PRIMARY KEY   -- e.g. 'Lloyd 335'
);

-- Student ↔ course roster (seed.classes)
CREATE TABLE enrollment (
  student_email TEXT NOT NULL REFERENCES student (email) ON DELETE CASCADE,
  course_code   TEXT NOT NULL REFERENCES course (code)   ON DELETE CASCADE,
  PRIMARY KEY (student_email, course_code)
);

-- Study Session
CREATE TABLE session (
  id                 TEXT PRIMARY KEY,
  name               TEXT NOT NULL,
  kind               TEXT NOT NULL
                     CHECK (kind IN ('Official', 'Student-run')),
  format             TEXT NULL
                     CHECK (format IS NULL OR format IN ('Overview', 'Drop-in')),
  course_code        TEXT NOT NULL REFERENCES course (code),
  starts_at          TIMESTAMPTZ NOT NULL,
  ends_at            TIMESTAMPTZ NOT NULL,
  location_name      TEXT NOT NULL REFERENCES location (name),
  topic_outline      TEXT NOT NULL DEFAULT '',
  maker_email        TEXT NULL REFERENCES student (email),
  schedule_sample    BOOLEAN NOT NULL DEFAULT FALSE,
  updated_at         DATE NOT NULL,
  baseline_signups   INTEGER NOT NULL DEFAULT 0
                     CHECK (baseline_signups >= 0),
  CHECK (ends_at > starts_at),
  CHECK (
    (kind = 'Official'     AND maker_email IS NULL AND format IS NOT NULL)
    OR
    (kind = 'Student-run'  AND maker_email IS NOT NULL AND format IS NULL)
  )
);

-- Signed-in student going / went
CREATE TABLE rsvp (
  student_email TEXT NOT NULL REFERENCES student (email) ON DELETE CASCADE,
  session_id    TEXT NOT NULL REFERENCES session (id)   ON DELETE CASCADE,
  created_at    TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  PRIMARY KEY (student_email, session_id)
);

-- Honor-code / safety report (Attended page; after session start)
CREATE TABLE report (
  student_email TEXT NOT NULL REFERENCES student (email) ON DELETE CASCADE,
  session_id    TEXT NOT NULL REFERENCES session (id)   ON DELETE CASCADE,
  submitted_at  TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  PRIMARY KEY (student_email, session_id)
);

-- Free/busy share (photo or manual). No CWID / name / class rooms.
CREATE TABLE schedule_share (
  id            BIGSERIAL PRIMARY KEY,
  student_email TEXT NOT NULL UNIQUE REFERENCES student (email) ON DELETE CASCADE,
  mode          TEXT NOT NULL CHECK (mode IN ('photo', 'manual')),
  has_photo     BOOLEAN NOT NULL DEFAULT FALSE,
  created_at    TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE free_busy_block (
  id                 BIGSERIAL PRIMARY KEY,
  schedule_share_id  BIGINT NOT NULL
                     REFERENCES schedule_share (id) ON DELETE CASCADE,
  label              TEXT NOT NULL CHECK (label IN ('Free', 'Busy')),
  starts_at          TIMESTAMPTZ NOT NULL,
  ends_at            TIMESTAMPTZ NOT NULL,
  CHECK (ends_at > starts_at)
);

-- Helpful indexes for Search / Schedule / Publish conflict checks
CREATE INDEX session_course_idx     ON session (course_code);
CREATE INDEX session_time_idx       ON session (starts_at, ends_at);
CREATE INDEX session_location_idx   ON session (location_name, starts_at, ends_at);
CREATE INDEX rsvp_session_idx       ON rsvp (session_id);
CREATE INDEX free_busy_schedule_idx ON free_busy_block (schedule_share_id, starts_at, ends_at);
```

### Derived (not stored)

```sql
-- UI “N signed up” = baseline + distinct RSVPs
-- signup_count(session) :=
--   session.baseline_signups
--   + (SELECT COUNT(*) FROM rsvp WHERE session_id = session.id)
```

### Demo clock

`STUDY_SECTOR.now` is fixture-only for “past / in progress / upcoming.” In a real DB you’d use `CURRENT_TIMESTAMP` (or inject a clock in tests) — not a column on `student`.
