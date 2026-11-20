---
name: Study Sector
type: architecture-spine
purpose: build-substrate
altitude: feature
paradigm: fixture-backed multi-page site
scope: Study Sector mockup
status: final
created: 2026-11-11
updated: 2026-11-18
binds: []
sources:
  - _bmad-output/planning-artifacts/prds/prd-Study Sector-2026-11-11/prd.md
  - _bmad-output/planning-artifacts/ux-designs/ux-Study Sector-2026-11-11/EXPERIENCE.md
  - _bmad-output/planning-artifacts/ux-designs/ux-Study Sector-2026-11-11/DESIGN.md
  - _bmad-output/planning-artifacts/epics.md
companions: []
---

# Architecture Spine — Study Sector

## Design Paradigm

Fixture-backed multi-page site. Each screen is its own HTML document. `seed.js` owns the Session records. `app.js` reads the fixture, applies the allowed writes (publish append and RSVP), filters, and paints the page. Pages do not declare sessions of their own.

Reconciled to `epics.md` on 2026-11-18.

## Invariants & Rules

```mermaid
flowchart LR
  pages[HTML pages] --> app[app.js]
  pages --> css[styles.css]
  app --> seed[seed.js]
  app --> store[sessionStorage]
```

### AD-1 — One fixture, four documents [ADOPTED]

- **Binds:** all
- **Prevents:** a single-page app on one route, hand-written session cards, or two script orders.
- **Rule:** Search, Session, Publish, and Schedule are `index.html`, `session.html`, `publish.html`, and `schedule.html`. `site/` is the document root. Links are those relative filenames, never a root-absolute path. Each document loads `styles.css`, then `seed.js`, then `app.js`, as classic scripts. `seed.js` assigns `window.STUDY_SECTOR` and nothing else does. `<body data-page>` is `search`, `session`, `publish`, or `schedule`. No framework and no bundler.

### AD-2 — Writes and one origin [ADOPTED]

- **Binds:** publish, search, session
- **Prevents:** an in-memory list that dies on navigation, a blank Session, a server, or silent publish without confirm.
- **Rule:** Publish appends one Student-run Session only after Confirm on the look-right popup. `app.js` stores appends in `sessionStorage` under `study-sector.appended` as a JSON array of Session objects, newest first. A missing key is an empty array. An append is refused unless `course`, `when`, and `where` are non-empty after trimming. `topicOutline` may be `""`. The stored object uses `kind` `Student-run`, `scheduleSample` false, `course` from the Name field, `makerEmail` copied from the signed-in constant, no `format`, and an `id` not already in the fixture or the array. Appended objects are never updated after write. There is no edit path. Opening a Session and the Schedule page never write Session records. Closing the tab drops the key. The required run is `site/` as the document root of one HTTP origin. `file://` is not the required run. `app.js` also stores RSVP'd Session ids in `sessionStorage` under `study-sector.rsvps` as a JSON array of id strings. Those ids are the signed-in Student's Attended Sessions. A missing key is an empty array. The same id is not stored twice. Cancel removes that id. Closing the tab drops that key too. No server.

### AD-3 — Painted identity [ADOPTED]

- **Binds:** all
- **Prevents:** a login form, a token, or a myBama request.
- **Rule:** `window.STUDY_SECTOR.email` is `jlee@crimson.ua.edu`. Every page paints it. Nothing sends it anywhere. `window.STUDY_SECTOR.now` is the demo clock `Thu 7:00 PM`.

### AD-4 — Query and filters stay in the address [ADOPTED]

- **Binds:** search, session
- **Prevents:** a search service, Topic-outline matching, a Back control that drops filters, or a Recommendation that ignores RSVPs.
- **Rule:** The query is the `q` parameter. An empty or absent `q`, with no active FR-9/FR-10 filters, renders the Recommendation. When `study-sector.rsvps` is empty, that is the append array, then fixture rows whose `scheduleSample` is not true, in fixture order (heading "Recently made"). When it is non-empty, the Recommendation is the Sessions whose ids are in that array (heading "Attended"). A non-empty `q` is the Class combobox text. It narrows the class-name options and the Session cards to a case-insensitive substring of `course`, including the schedule sample. It does not match `topicOutline`. FR-9 adds `from`, `to`, `where`, and `kind` to that same URL. FR-10 adds `format` as `Overview` or `Drop-in`. `from` and `to` are weekday-and-time strings such as `Tue 5:00 PM`. Any one of them active applies those filters on top of `q`, including the schedule sample when it matches. `session.html` copies `q` and those filter parameters onto its own URL, and its Back link is `index.html` with the same parameters. A successful publish opens `index.html` with no `q` and no filter parameters. The query and the filters do not change the signed-in email.

### AD-5 — The sample is a flag; schedule excludes by question [ADOPTED]

- **Binds:** schedule, search
- **Prevents:** the schedule sample appearing in the opening Recommendation, reading file bytes, or treating the photo as the match input.
- **Rule:** Exactly one fixture row has `scheduleSample: true`. The Recommendation excludes it. Schedule renders a question field and a file field. The result area stays empty until a file is chosen. Nothing reads the file bytes. After a file is chosen, FR-6 excludes Sessions outside the schedule stated in the question. The question is read for weekdays and clock times only. `before <weekday> <time>` keeps Sessions that end at or before that point. `after <weekday> <time>` keeps Sessions that start at or after that point. A weekday alone means that whole day. `from <weekday> <time> to <weekday> <time>` keeps Sessions that overlap that span. Week order is Mon through Sun. A question with no weekday shows "The schedule needs a day." Changing the question changes that exclusion. Changing the file does not. The result includes the sentence "This match does not read the photo."

### AD-6 — Kind is text [ADOPTED]

- **Binds:** all
- **Prevents:** color, or a separate list, being the only way to tell Official from Student-run.
- **Rule:** `kind` is `Official` or `Student-run`. Every card and the Session page render that word. Official Sessions also have `format` `Overview` or `Drop-in`, shown as text on the card and Session page. Student-run Sessions have no `format`.

### AD-7 — When and where are display strings [ADOPTED]

- **Binds:** all
- **Prevents:** one page storing a `Date` and another storing the words the student reads.
- **Rule:** `when` and `where` are display strings. No page stores a `Date`. Search filters (FR-9), schedule exclusion (FR-6), and the RSVP over/not-over check read `when` only to test weekday and clock time against the displayed range or against `window.STUDY_SECTOR.now`. The stored value stays the display string. A `when` that does not match `Ddd h:mm–h:mm AM/PM` is excluded while a range filter is active.

### AD-8 — The fixture is the demo [ADOPTED]

- **Binds:** all
- **Prevents:** a second seed, or a Recommendation that is not the graded list.
- **Rule:** `window.STUDY_SECTOR.sessions` is exactly these rows, in this order. `makerEmail` is `""` on both Official rows.

| id | kind | format | course | when | where | topicOutline | makerEmail | scheduleSample |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| ch101 | Official | Overview | CH 101 | Tue 5:00–8:00 PM | Lloyd 335 | Stoichiometry and limiting reactant for exam 2. | "" | false |
| math125 | Student-run | | MATH 125 | Wed 7:00–8:30 PM | Gorgas 205 | Related rates. Bring the homework set. | alex@crimson.ua.edu | false |
| py211 | Official | Drop-in | PY 211 | Thu 6:00–8:00 PM | Lloyd 306 | Newton's laws problem set. | "" | true |

### AD-9 — A Session is an id in the query [ADOPTED]

- **Binds:** search, session
- **Prevents:** a hash route, a stored "last opened" id, or a Session page that always shows CH 101.
- **Rule:** A card links to `session.html?id=` plus that row's `id`, and adds `q`, `from`, `to`, `where`, `kind`, and `format` when those parameters are non-empty. `session.html` reads `id` and renders that row's `course`, `kind`, `format` when it is Overview or Drop-in, `when`, `where`, and `topicOutline`. An unknown `id` renders no Session. Opening does not write. RSVP and Cancel RSVP write only `study-sector.rsvps`.

## Consistency Conventions

| Concern | Convention |
| --- | --- |
| Naming | Pages and `data-page` values as in AD-1. Fields as in AD-8. Storage keys `study-sector.appended` and `study-sector.rsvps`. Global `window.STUDY_SECTOR`. |
| Data & formats | `id` is a stable string. `topicOutline` is a string (may be `""`). `makerEmail` is a Crimson email or `""`. `format` is `Overview`, `Drop-in`, or absent on Student-run. Append order is newest first. |
| State | `app.js` is the only reader and writer of `study-sector.appended` and `study-sector.rsvps`. CSS custom properties in `styles.css` carry the DESIGN.md tokens. No other stylesheet. |

## Stack

| Name | Version |
| --- | --- |
| Browser HTML, CSS, and classic scripts | no package pin |

## Structural Seed

```text
site/
  index.html       # data-page=search
  session.html     # data-page=session
  publish.html     # data-page=publish
  schedule.html    # data-page=schedule
  styles.css
  seed.js          # window.STUDY_SECTOR
  app.js           # read, filter, append, RSVP, render
```

`site/` is the release and the document root. No environment variables, no secrets, no remote provider. Any static HTTP server can host it.

## Deferred

- Which static HTTP server hosts `site/`.
- A token build step. Copy the DESIGN.md values into `styles.css` by hand.
