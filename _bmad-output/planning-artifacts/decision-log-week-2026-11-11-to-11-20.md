# Study Sector — Decision Log

**Week:** Nov 11–20, 2026  
**What this is:** Product and build choices we locked in, in order.  
**Sources:** brief / PRD / UX / architecture / spec memlogs, sprint change (Nov 18), epic contexts, process-model work (Nov 20).

---

## How to read this

1. **Nov 11** — shaped the product and stack  
2. **Nov 16** — trimmed the backlog  
3. **Nov 18** — fixed doc conflicts (epics won)  
4. **Build** — how the mockup is coded  
5. **Nov 20** — process models + GitHub  

Anything under **Still out** was never in scope.

---

## 1. Wednesday, Nov 11 — Product shape

### What we’re building
- A **website** for UA students.
- Two kinds of sessions: **Official** (TA/dept) and **Student-run**.
- For **MIS430** — an interactive **mockup**, not a live campus product.
- Grade bar = **four clickable stories**, not a real feed of every UA tutoring page.

### The problem (not the solution)
- Students can’t find session info.
- It lives in Blackboard, the syllabus, a one-off in-class mention — or nowhere.
- myBama search for “study sessions” returns nothing.
- Peers fill the gap today.

### Core product rules
- Site **opens on Search**.
- Student is already signed in with a **Crimson email** (myBama-shaped; no real login).
- **Recommendation:** Attended sessions if they have any; otherwise **Recently made**.
- Graded demo student has **no** Attended sessions → they see Recently made.
- Tutors and student hosts use the **same Publish form**.
- Official sessions in the mockup are **seeded**, not pulled live.
- AI Schedule only has to **look** right: ask + photo + a sample match. No model. Doesn’t read the image.

### Screens
1. Search  
2. Session  
3. Publish  
4. AI Schedule  

Session is a **full page**, not a modal.

### Look & demo seed
- Crimson on warm paper, Source Sans 3, desktop-first (720px breakpoint).
- Jordan: `jlee@crimson.ua.edu`
- On Search: **CH 101**, **MATH 125**
- Schedule-only sample: **PY 211**

### How it’s built (architecture)
- Plain **HTML / CSS / JS** — no React, no npm, no bundler.
- One folder: `site/` (multi-page).
- `seed.js` owns the session data; pages just render it.
- Signed-in email = a **constant** in the seed.
- Only write: **Publish** → `sessionStorage` (survives page hops in the same tab).
- Opening a Session does **not** write attendance.
- Search query matches **Topic outline** text (later revised — see Nov 18).
- `when` and `where` stored as **display strings**.
- Serve over **HTTP** with `site/` as the root (don’t rely on `file://` for storage).

### Spec capabilities (what must work)
1. Already signed in  
2. See Recently made when no Attended  
3. Open a Session → when, where, topic  
4. Search / clear query  
5. Publish a Student-run session  
6. Tell Official vs Student-run apart  
7. Schedule screen → sample match after choosing a file  

---

## 2. Sunday, Nov 16 — Backlog

**Keep this sprint (must-haves):** the original four stories.

**Park for later (not this sprint):**
- Struggling topics ahead  
- Headcount  
- Drop-in vs overview *(later pulled into sprint via epics — see Nov 18)*  
- “Advertised for a workable time” (not the same as AI Schedule)  
- Extra “find student-run groups” story (already covered by Search)

**Drop:** “required for my class.”

---

## 3. Tuesday, Nov 18 — Epics win (docs catch up)

Planning found the **PRD and architecture disagreeing with `epics.md`**.

**Call:** Epics are the source of truth. Rewrite PRD + architecture. Don’t cut MVP.

### What changed
| Topic | Locked to |
|---|---|
| Publish fields | **Required:** class name, when, where. **Optional:** topic outline. Confirm popup before save. |
| Search | **Class** combobox matches `course` (not topic text). |
| RSVP | In scope. RSVP’d sessions become Attended / You’re going. |
| Filters | Time range, location, Official/Student-run, Overview/Drop-in. |
| Schedule | Exclude sessions that don’t fit the **question text**. Photo still unread. |
| MVP | FR-1 through FR-10. |
| Storage | Two `sessionStorage` keys (appended sessions + RSVPs). |
| `when` | Still stored as a string; **parsed** when filters / schedule / RSVP need a clock. |

---

## 4. Build decisions (Epic 1 & 4)

### Pages & load order
`index.html` (Search) · `session.html` · `publish.html` · `schedule.html`  
Scripts: `styles.css` → `seed.js` → `app.js`

### Seed data (order)
1. `ch101` — Official, Overview  
2. `math125` — Student-run  
3. `py211` — Official, Drop-in, schedule sample (hidden from opening Recommendation)

### URL carries state
`q`, `from`, `to`, `where`, `kind`, `format`  
Session links keep filters; Back restores them.

### Filters / clock
- Parse `when` like `Tue 5:00–8:00 PM`
- Week runs Mon → Sun  
- If “To” is before “From” → no matches  
- First load assumes **empty RSVPs**

### Schedule (Epic 4)
- Reuse the same `when` parsing  
- Never invent new sessions on that screen  
- Exclusion is client-side from the question + existing sessions  

---

## 5. Friday, Nov 20 — Process models & repo

### Process models (`process-models.html`)
- Two swimlane diagrams only: **Current** and **Future**
- Horizontal **rows** (lanes), not stacked blocks  
- Point of the diagrams: **how many steps** discovery takes  
- **University sites stay in Future** — they still create Official sessions; they feed the app instead of being hunted one-by-one  
- Peer hunting drops off the Future happy path  
- No UI chrome (e.g. “show Crimson email”) — app/discovery flow only  
- Handoffs labeled in plain English (“Uses row below…”)

### Repo
- Initial commit on `main`  
- Run the mockup: serve `site/` (e.g. `python -m http.server`)

---

## Still out of scope (whole week)

- Live Blackboard / myBama / dept feeds  
- Real myBama login  
- Real vision / AI model  
- Calendar sync, messaging, booking, payments  
- Attendance roll call / check-in  
- Production campus service  
- Interview counts on screen  
- Second signed-in student in the graded demo  
- npm / UI framework  
- Keeping published data after the tab closes  

---

## One-line timeline

> **Mockup for UA students → four screens, seeded data → epics force RSVP/filters/optional topic → build static `site/` → document Current vs Future process.**
