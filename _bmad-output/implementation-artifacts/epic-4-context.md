# Epic 4 Context: Ask for a Session that fits

<!-- Compiled from planning artifacts. Edit freely. Regenerate with compile-epic-context if planning docs change. -->

## Goal

A Student opens the Schedule screen, uploads a schedule photo, and types when they are free. The screen keeps only Sessions whose day/time fit that question and drops the rest. The photo is never read; changing the question changes the list, swapping the file does not.

## Stories

- Story 4.1: Exclude Sessions outside the schedule in the question

## Requirements & Constraints

- Schedule is a separate page from Search. Fields: "What do you need" and "Schedule photo". Lede: "Add your schedule photo" (not "Let AI scan your week"). No spinner, confidence score, or "Analyzing…".
- Results stay empty until a file is chosen. File bytes are never read. After a file is chosen, show matching Sessions plus "This match does not read the photo."
- Question parsing uses weekdays and clock times only (Mon–Sun). No weekday → "The schedule needs a day." and no Session cards.
- `before <weekday> <time>` keeps Sessions that end at or before that point. `after <weekday> <time>` keeps Sessions that start at or after. A weekday alone means that whole day. `from … to …` keeps Sessions that overlap the span. To earlier than From → no matches.
- Sample checks: `before Thu 6:00 PM` → CH 101 + MATH 125 (not PY 211); `after Wed 8:00 PM` → PY 211 only; `Thu` → PY 211; `from Tue 5:00 PM to Wed 9:00 PM` → CH 101 + MATH 125.
- Schedule may show the `scheduleSample` row when it fits. Opening a card goes to `session.html?id=` and must not write `sessionStorage`.
- No live vision model, Blackboard/myBama feeds, or calendar sync.

## Technical Decisions

- Same static `site/` stack: `schedule.html` → `styles.css` → `seed.js` → `app.js`. `data-page="schedule"`. Relative links only.
- Reuse existing `when` parsing / Mon–Sun minute timeline already used by Search range and RSVP over-checks. Do not store `Date` objects; `when`/`where` stay display strings.
- Opening Schedule never appends Session records. Exclusion is client-side from question text + fixture/appended Sessions.

## UX & Interaction Patterns

- Same visual system (paper/ink/crimson tokens, Source Sans 3, top bar with Schedule ink). Form and results one column; visible labels; focus rings on fields and cards.
- Empty results before file; after file, Session cards match Search card pattern (whole-card hit target).

## Cross-Story Dependencies

- Depends on Epic 1 seed + Session cards/links and Epic 1 `when` parsing. Independent of Publish confirm and RSVP storage for the exclusion path itself.
