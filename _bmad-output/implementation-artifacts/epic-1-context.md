# Epic 1 Context: Find a Session

<!-- Compiled from planning artifacts. Edit freely. Regenerate with compile-epic-context if planning docs change. -->

## Goal

A signed-in Student opens Search, sees Recently made Sessions (no RSVPs on first load), and can open any Session to read class name, time, location, and Topic outline when set. Official and Student-run share one list. Class combobox and filters (time range, location, kind, Overview/Drop-in) narrow that list without a separate Filter button.

## Stories

- Story 1.1: See Recently made Sessions
- Story 1.2: Read a Session
- Story 1.3: Narrow by class
- Story 1.4: Filter by a time range, location, and type
- Story 1.5: Filter department sessions by Overview or Drop-in

## Requirements & Constraints

- Deliverable is a static mockup under `site/` served as one HTTP origin (`file://` not required). No framework, bundler, login, live feeds, or vision model.
- Signed-in email is painted on every screen: `jlee@crimson.ua.edu`. No login/logout/dashboard/sidebar.
- First-load Recommendation (empty Class, no filters, empty RSVPs): heading "Recently made"; CH 101 then MATH 125; exclude `scheduleSample` (PY 211).
- Session name is the class and never blank; blank-name Sessions are not rendered. Topic outline may be blank.
- Class combobox matches `course` only (case-insensitive substring), not Topic outline. Empty Class + cleared filters restores Recommendation.
- Filters: From/To (both required to apply), Location substring of `where`, Type = Official|Student-run, Format = Overview|Drop-in. Active filter with empty Class uses heading "Filtered". Zero matches: "No sessions match that."
- Locked copy: "Class", "Recently made", "Official", "Student-run", "Topic outline". Avoid vibe/marketing synonyms.
- RSVP click path stays available with filters cleared (filters optional). Attendance roll call is out of scope for this epic.

## Technical Decisions

- Four HTML pages: `index.html` (search), `session.html`, `publish.html`, `schedule.html`. Relative filename links only. Load order: `styles.css` → `seed.js` → `app.js`. `data-page` = search|session|publish|schedule. Only `seed.js` assigns `window.STUDY_SECTOR`.
- Fixture (exact order): `ch101` Official Overview; `math125` Student-run; `py211` Official Drop-in with `scheduleSample: true`. Official `makerEmail` is `""`.
- URL state: `q`, `from`, `to`, `where`, `kind`, `format`. Session links carry `id` plus non-empty filters; Back restores them on Search. Opening a Session does not write storage.
- `when`/`where` stay display strings; range filters parse `when` as `Ddd h:mm–h:mm AM/PM`. Bad `when` drops out while range is active. Week order Mon–Sun; To before From → no matches.
- Epic 1 read path does not require writes; append/RSVP keys exist for later epics but Story 1.1 assumes empty RSVPs.

## UX & Interaction Patterns

- Tokens in `styles.css`: paper `#F7F4EF`, ink `#1C1917`, muted `#5C564E`, crimson `#9E1B32`, line `#E4DDD4`, official `#3F3A36`, student-run `#1F4B3A`, focus `#1D4ED8`. Source Sans 3 only. Radii 6px (controls) / 10px (cards). Spacing 4–24px; page pad 24px. No drop shadows; 1px line borders. No pills.
- Top bar: email top-right; Search / Publish / Schedule links — current ink, others crimson.
- Session card: whole card hit target; title = class; Official/Student-run chip (+ Overview/Drop-in when Official); time; location; Topic outline if non-empty.
- Desktop ≥720px: two-column card grid. Below 720px: one column; top bar wraps with all three links visible. Session page stays one column, full-width surface (not a modal).
- Focus ring uses focus color on links, cards, fields. Visible labels above fields.

## Cross-Story Dependencies

- 1.1 scaffolds `site/` + seed + shell styles + Recommendation list; later Epic 1 stories add Session page detail, combobox, and filters on that foundation.
- Epic 2 will flip Recommendation to Attended via `study-sector.rsvps`; Epic 1 stories must not seed RSVPs on first load.
- Publish/Schedule pages exist as linked shells for nav completeness; their behavior is Epic 3/4.
