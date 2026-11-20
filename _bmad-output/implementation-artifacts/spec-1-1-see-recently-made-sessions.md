---
title: '1.1 See Recently made Sessions'
type: 'feature'
created: '2026-11-18'
status: 'done'
route: 'dispatch'
review_loop_iteration: 1
baseline_commit: 'NO_VCS'
context:
  - '{project-root}/_bmad-output/implementation-artifacts/epic-1-context.md'
---

<frozen-after-approval reason="human-owned intent — do not modify unless human renegotiates">

## Intent

**Problem:** There is no `site/` yet. A reviewer cannot open Search already signed in and see Recently made Sessions.

**Approach:** Scaffold the four-page static site with shared CSS/seed/app, paint identity on every page, and render the Recently made Recommendation (CH 101 then MATH 125) on Search from the fixture.

## Boundaries & Constraints

**Always:**
- `site/` is the document root; relative filename links only; classic scripts `styles.css` → `seed.js` → `app.js`
- Only `seed.js` assigns `window.STUDY_SECTOR`
- Fixture exactly these three rows (en-dash `–` in `when`, not ASCII `-`): `ch101` Official Overview CH 101 `Tue 5:00–8:00 PM` Lloyd 335 topic "Stoichiometry and limiting reactant for exam 2."; `math125` Student-run MATH 125 `Wed 7:00–8:30 PM` Gorgas 205 topic "Related rates. Bring the homework set." maker `alex@crimson.ua.edu`; `py211` Official Drop-in PY 211 `Thu 6:00–8:00 PM` Lloyd 306 topic "Newton's laws problem set." `scheduleSample: true`. Official `makerEmail` `""`
- Recommendation: read `sessionStorage` key `study-sector.appended` (missing → `[]`), then non-`scheduleSample` fixture rows; with empty RSVPs / no `q` / no filters → heading "Recently made", CH 101 then MATH 125
- Top bar: Search / Publish / Schedule links; Crimson email top-right
- DESIGN tokens in CSS custom properties; Source Sans 3; no shadows; 1px line card borders; chip colors official `#3F3A36` / student-run `#1F4B3A`; focus ring `#1D4ED8`

**Never:**
- Framework, bundler, login, sidebar, dashboard, live feeds
- Class combobox, From/To/Location/Type/Format filters (stories 1.3–1.5)
- RSVP UI; writing `study-sector.rsvps` or `study-sector.appended` (read-only for Recommendation)
- Topic-outline search; inventing Sessions beyond the fixture
- Copy: "Find your perfect study vibe", "Picked for you", "Verified", "Community", "Description", "About"

## I/O & Edge-Case Matrix

| Scenario | Input / State | Expected Output / Behavior | Error Handling |
|----------|--------------|---------------------------|----------------|
| First load Search | Open `index.html`, no RSVPs, no query params, missing append key | Email top-right `jlee@crimson.ua.edu`; nav Search ink / Publish+Schedule crimson; heading "Recently made"; cards CH 101 then MATH 125 | N/A |
| Schedule sample excluded | Fixture includes py211 `scheduleSample: true` | PY 211 not in Recommendation list | N/A |
| Card content | CH 101 / MATH 125 cards | Title = course; Official/Student-run chip (colored); when with en-dash; where; topicOutline when non-empty; exact fixture copy | Blank `course` → do not render card |
| Shell pages | Open session/publish/schedule.html | Same script order, `data-page`, email painted; relative nav links | Unknown session id → no Session body (detail in 1.2) |
| Responsive | Viewport &lt;720px vs ≥720px | One-col cards + wrapping top bar vs two-col cards | N/A |

</frozen-after-approval>

## Code Map

- `site/` — **does not exist**; create all deliverables here
- `_bmad-output/planning-artifacts/ux-designs/ux-Study Sector-2026-11-11/mockups/key-search.html` — visual reference only; DESIGN/epics win (mock uses wrong search label and frame chrome)
- `_bmad-output/planning-artifacts/architecture/.../ARCHITECTURE-SPINE.md` — AD-1/3/4/6/8 structure and fixture
- `_bmad-output/implementation-artifacts/epic-1-context.md` — distilled Epic 1 constraints
- Do not invent a package.json, router, or second stylesheet

## Tasks & Acceptance

**Execution:**
- [x] `site/seed.js` -- Define `window.STUDY_SECTOR` with `email`, `now: 'Thu 7:00 PM'`, and the three fixture rows using en-dash `when` strings and Official `format` -- single source of Session data
- [x] `site/styles.css` -- CSS variables for colors (incl. official/student-run chips)/type/radius/spacing; top bar with email top-right; card grid (1/2 col at 720px); focus rings; no shadows -- DESIGN tokens live here by hand
- [x] `site/index.html` -- `data-page=search`; top bar; empty main mount for Recommendation; load css→seed→app -- Search entry
- [x] `site/session.html` / `site/publish.html` / `site/schedule.html` -- Matching shells with correct `data-page` and nav current-state -- AC requires four documents
- [x] `site/app.js` -- Paint email top-right on all pages; on search with no `q`/filters and empty RSVPs: read append key (missing→`[]`) then non-sample fixture, render Recently made; skip blank `course`; cards link `session.html?id=` -- Recommendation behavior (read-only storage)
- [x] Manual verify via static HTTP server with `site/` as document root -- `file://` is not the required run

**Acceptance Criteria:**
- Given `site/` served over HTTP, when `index.html` opens, then email and Search/Publish/Schedule appear with Search in ink and no login/logout/sidebar
- Given no RSVPs and no query/filters, when Search loads, then heading is "Recently made", cards are CH 101 then MATH 125, PY 211 absent
- Given those cards, when inspected, then titles/chips/when/where/topics match the fixture text in the story AC
- Given `seed.js`, when `window.STUDY_SECTOR` is read, then email and three sessions match architecture; only seed assigns the global
- Given each of the four HTML documents, when loaded, then script order, `data-page`, relative links, tokens, responsive grid, and focus rings hold

## Implementation Notes

- Created `site/` scaffold: seed, styles, four HTML shells, app.js recommendation renderer (read-only append/RSVP keys).
- Exported app helpers via CommonJS branch for matrix tests without bundling.
- Verified: `node tests/story-1-1.test.cjs` (all matrix rows); HTTP serve on :8765 for index/seed.
- Review (inline; external subagents unavailable): patched paintEmail + renderSearch test; deferred Session facts and Publish/Schedule behavior.
- Publish/Schedule form chrome added post-scaffold so nav targets are not blank.

## Spec Change Log

## Review Triage Log

- high — fixture `when` en-dash not pinned — pinned exact fixture strings with `–` in Always + seed task — avoids ASCII hyphen breaking later parsers
- medium — append key read vs write ambiguous — Always read missing→`[]`; Never write-only clarified — avoids skipping append merge or inventing writes
- medium — email position unspecified — Always + tasks: top-right — matches UX top bar
- medium — chip colors missing from Always — official/student-run hex in Always + styles task — chips not color-only but colors required
- high — paintEmail switched to querySelectorAll and broke matrix shell test — patched paintEmail fallback + test fake root — carried: multi-node email paint for publish maker line
- medium — no renderSearch mount assertion in tests (verification-gap) — added renderSearch unit test — regression would leave Search blank
- false — Object.fromEntries needs polyfill — modern browsers / Node 24 used for demo; not a reachable failure here
- low — card title uses 28px page-title scale — cosmetic; rejected (would need design token split, not a one-line fix)
- defer — session.html has no Session facts — story 1.2 owns it; logged in deferred-work.md
- defer — Publish/Schedule forms do not write/exclude — Epic 3/4; logged in deferred-work.md
- false — active `q`/filters blank the Search mount — by design until 1.3–1.5; Recommendation path with empty search still covered

## Design Notes

Agent decisions (user-invisible):
- No Class field or filters on Search in this story — added in 1.3–1.5
- Overview/Drop-in text on cards deferred to 1.5; fixture still stores `format`
- Load Source Sans 3 via Google Fonts `<link>` in each HTML head (system sans fallback if CDN blocked)
- Session/publish/schedule are shells only; Session fact rendering is story 1.2
- Card markup: whole-card `<a>` to `session.html?id=...` so 1.2 can land without rework

## Verification

**Commands:**
- `node tests/story-1-1.test.cjs` -- expected: all matrix checks passed
- `python -m http.server 8765 --directory site` -- expected: GET `/index.html` and `/seed.js` 200

**Manual checks (if no CLI):**
- Open Search over HTTP; confirm Recently made CH 101 then MATH 125, email top-right, nav colors, responsive grid, focus rings
- DevTools: `window.STUDY_SECTOR.sessions` length 3; py211 `scheduleSample === true`
