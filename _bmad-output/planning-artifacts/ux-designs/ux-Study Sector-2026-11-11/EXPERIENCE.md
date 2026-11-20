---
title: "Study Sector experience"
status: final
created: 2026-11-11
updated: 2026-11-11
sources:
  - _bmad-output/planning-artifacts/prds/prd-Study Sector-2026-11-11/prd.md
  - _bmad-output/planning-artifacts/prds/prd-Study Sector-2026-11-11/addendum.md
---

# Study Sector — Experience Spine

Behavior for the mockup. Visual tokens live in `DESIGN.md`. Glossary terms match the PRD. This spine does not repeat the product case.

## Foundation

A website. No component library. `DESIGN.md` is the whole visual system. Spines win on conflict with anything in `mockups/`.

Desktop-first responsive web. The reviewer is on a laptop. A phone still reaches every surface in one column. There is no app, no install, and no login step.

The sample Student is Jordan, `jlee@crimson.ua.edu`, already signed in, with no Attended Sessions. The opening Recommendation is Recently made Sessions.

Demo seed:

| Session | Label | When | Where | Topic outline | On the opening Recommendation |
|---|---|---|---|---|---|
| CH 101 | Official | Tue 5:00–8:00 PM | Lloyd 335 | Stoichiometry and limiting reactant for exam 2. | Yes |
| MATH 125 | Student-run | Wed 7:00–8:30 PM | Gorgas 205 | Related rates. Bring the homework set. Session maker `alex@crimson.ua.edu`. | Yes |
| PY 211 | Official | Thu 6:00–8:00 PM | Lloyd 306 | Newton's laws problem set. | No. This is the AI schedule sample. |

## Information Architecture

| Surface | Reached from | Purpose |
|---|---|---|
| Search | Open the site. Link: Search | Signed-in Crimson email, query, Recommendation or filtered Sessions |
| Session | A Session card on Search, or the result on the AI schedule screen | Start time, location, Topic outline, Official or Student-run, Session maker when the Session is Student-run |
| Publish | Link: Publish | Form for a Student-run Session |
| AI schedule screen | Link: Schedule | Question, image upload, one seeded Session that is not in the opening Recommendation |

Search is the only opening surface. Publish and the AI schedule screen are siblings, not steps inside Search. Session is pushed onto from a card, and Back returns to the list the Student left.

Every PRD behavior lands on one of these four. Nothing else is a screen.

## Voice and Tone

Microcopy. Brand posture is in `DESIGN.md`.

| Do | Don't |
|---|---|
| "Search sessions" | "Find your perfect study vibe" |
| "Recently made" | "Picked for you" |
| "Official" / "Student-run" | "Verified" / "Community" |
| "Topic outline" | "Description" or "About" |
| "Add your schedule photo" | "Let AI scan your week" |
| "This match is a sample. It does not read the photo." | A spinner, a confidence score, or "Analyzing…" |

The sample line on the AI schedule screen is required. The feature must not look like it worked.

## Component Patterns

| Component | Use | Behavioral rules |
|---|---|---|
| Session card | Search, AI schedule result | Whole card opens Session. Chip reads Official or Student-run. Time, location, and Topic outline are visible without opening. |
| Query field | Search | Empty field shows the Recommendation. Typed text keeps only Sessions whose Topic outline contains that text, case-insensitive. Clearing the field restores the Recommendation. The Crimson email does not change. |
| Publish form | Publish | Fields: start time, location, Topic outline. Session maker is the signed-in Crimson email and is not editable. Submit is blocked while any of the three fields is empty. The empty field is named under itself. |
| Schedule form | AI schedule screen | Question text and a file input. After a file is chosen, the same seeded Session is shown. Replacing the file or editing the question does not swap the Session. |
| Type chip | Cards and Session | The words Official and Student-run are the distinction. Color is reinforcement only. See `{colors.official}` and `{colors.student-run}`. |

## State Patterns

| State | Where | What the Student sees |
|---|---|---|
| Signed in | Every surface | Crimson email. No login, no logout. |
| Recommendation | Search, query empty | Recently made Sessions. Heading: "Recently made". Jordan has no Attended Sessions, so that branch is not on screen. |
| Filtered | Search, query non-empty | Matching Sessions only. Heading is the query text. Zero matches: "No sessions match that." The Recommendation does not stay up behind the empty message. |
| Invalid form | Publish | Submit does nothing. Each empty required field says what is missing. |
| Sample match | AI schedule screen, after a file is chosen | One Session not in the opening Recommendation, plus the sentence that the match is a sample. Before a file is chosen, the result area is empty. |
| Just published | Search, after a successful submit | The new Student-run Session is in the list. The query is empty, so the Recommendation is showing and includes it. |

A newly published Session counts as the most Recently made Session and appears first.

Opening a Session does not mark it attended.

## Interaction Primitives

- Click or tap a Session card to open Session. Back returns to Search without clearing the query.
- Type in the query. The list updates from the text already in the field. There is no separate Search button.
- Publish: fill three fields, submit, land on Search.
- Schedule: type a question, choose a file, see the sample Session. Choosing another file leaves that Session in place.
- There is no keyboard-shortcut layer. Tab order follows the bar, then the page.

## Accessibility Floor

- Every field has a visible label, not placeholder-only.
- Focus uses `{colors.focus}` and is visible on cards, links, fields, and buttons.
- Official versus Student-run is text, not color alone.
- The file input's name is "Schedule photo". The sample sentence is text, not only an icon.
- Contrast: `{colors.ink}` and `{colors.crimson}` on `{colors.paper}` must meet WCAG AA for text. `{colors.muted}` is large or secondary only if it still meets AA.
- No motion required to understand a result.

## Responsive & Platform

Below 720px the card grid is one column and the top bar wraps so Search, Publish, and Schedule stay visible. At 720px and above, cards are two columns. Session, Publish, and the AI schedule screen stay one column at every width so the Topic outline can be read.

Not an installed app. Not embedded in a real myBama page for this mockup. The Crimson email is shown as if that embed already happened.

## Key Flows

### UJ-1. Jordan sees a Session they can actually go to

1. Jordan opens Search, already signed in as `jlee@crimson.ua.edu`. The query is empty. Recently made shows CH 101 (Official) and MATH 125 (Student-run).
2. Jordan opens the CH 101 card.
3. Climax: the Session screen shows Tue 5:00–8:00 PM, Lloyd 335, and the Topic outline "Stoichiometry and limiting reactant for exam 2."

Failure: Jordan types "poetry". Search says "No sessions match that." Clearing the field restores Recently made.

### UJ-2. Jordan publishes a Session

1. Jordan opens Publish.
2. Jordan enters Thu 4:00–5:00 PM, Gorgas 101, and a Topic outline "MIS 430 exam review. Bring questions."
3. Jordan submits.
4. Climax: Search shows that Student-run Session first, labeled Student-run, Session maker `jlee@crimson.ua.edu`.

Failure: Jordan submits with an empty Topic outline. The form stays, and that field says it is required. Nothing is added to Search.

### UJ-3. Jordan tries the schedule screen

1. Jordan opens Schedule. The result area is empty.
2. Jordan types "physics before Thursday night" and chooses a photo.
3. Climax: PY 211 appears. It was not on the opening Recommendation. The screen says "This match is a sample. It does not read the photo."

Failure: Jordan changes the question or chooses a different photo. PY 211 stays. The screen never swaps in CH 101 or MATH 125.

Visual references, spines win on conflict:

- Search at rest: `mockups/key-search.html`
- Session climax: `mockups/key-session.html`
- Publish form: `mockups/key-publish.html`
- Schedule after a photo is chosen: `mockups/key-schedule.html`
