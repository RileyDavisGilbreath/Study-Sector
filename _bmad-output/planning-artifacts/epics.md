---
status: final
stepsCompleted:
  - step-01-validate-prerequisites
  - step-02-design-epics
  - step-03-create-stories
  - step-04-final-validation
inputDocuments:
  - _bmad-output/planning-artifacts/prds/prd-Study Sector-2026-11-11/prd.md
  - _bmad-output/planning-artifacts/architecture/architecture-Study Sector-2026-11-11/ARCHITECTURE-SPINE.md
  - _bmad-output/planning-artifacts/ux-designs/ux-Study Sector-2026-11-11/DESIGN.md
  - _bmad-output/planning-artifacts/ux-designs/ux-Study Sector-2026-11-11/EXPERIENCE.md
---

# Study Sector - Epic Breakdown

## Overview

This document provides the complete epic and story breakdown for Study Sector, decomposing the requirements from the PRD, UX Design if it exists, and Architecture requirements into implementable stories.

## Requirements Inventory

### Functional Requirements

FR-1: The mockup shows the Student already signed in with a Crimson email. A reviewer sees that email on the opening screen and never signs in. A real myBama login is out of scope.

FR-2: The opening search shows the Recommendation for the signed-in Student. On first load that Student has no Attended Sessions, so the previews are Recently made Sessions. There is no second Student and no seeded Attended Session. An RSVP is an Attended Session for that Student. Once any RSVP exists, the Recommendation is those Attended Sessions.

FR-3: The Student can open a Session and read its name, start time, location, and Topic outline. The name is the class, and it is never blank. The Topic outline is the description and can be blank. Official Sessions and Student-run Sessions use the same facts.

FR-4: The Student can publish a Student-run Session with a name, a start time, and a location. The name is the class. The Name field is required when making a Session: the form will not submit while the name, the start time, or the location is blank. Whitespace alone is blank. Location is required. The Topic outline is optional. A blank Topic outline is stored as `""`. After the required fields are filled, Publish session opens a confirm popup that shows the name, start time, location, Topic outline, and Session maker so the Student can check they are right. Confirm writes the Session. Cancel on the popup closes it and writes nothing. There is no edit after publish: the Session screen has no edit control, Publish has no edit path, and `study-sector.appended` objects are not updated after they are written. The new Session shows that name, shows the signed-in Crimson email as Session maker, and is visible in search after publish.

FR-5: Seeded Official Sessions and Student-run Sessions appear in the same search. Each is labeled Official or Student-run. Every Session has a non-empty name, a start time, and a location. The name is the class. The Topic outline is the description under that name.

FR-6: The AI schedule screen is separate from search. The Student can enter a question and upload an image. The screen excludes Sessions whose day and time fall outside the schedule in the question. The question is read for weekdays and clock times only. The image is not read. Changing the question changes which Sessions are excluded. Changing the image does not. A question with no weekday excludes nothing and says the schedule needs a day. `before <weekday> <time>` keeps Sessions that end at or before that point. `after <weekday> <time>` keeps Sessions that start at or after that point. A weekday alone means that whole day. `from <weekday> <time> to <weekday> <time>` keeps Sessions that overlap that span. Week order is Mon through Sun.

FR-7: Search has a Class combobox. It lists every class name, one option per name, including a class that is only on the schedule sample. Typing narrows that list to class names that contain the text, case-insensitive. The Session cards follow the classes still in the list. The Topic outline is not matched. An empty field restores the full class list and the Recommendation. The signed-in Crimson email does not change.

FR-9: On Search, the Student can filter Sessions by a From/To range, location, and Official or Student-run. Class narrowing is the FR-7 combobox, not a second field. The range is weekday and time, because a Session stores `when` as `Ddd h:mm–h:mm AM/PM` and has no calendar date. Both ends are required before the range applies. A Session stays when its meeting overlaps the span from From through To, using Mon through Sun. If To is earlier than From, no Session matches. A `when` that does not match the pattern is excluded while the range is active. Location is a case-insensitive substring of `where`. Official or Student-run matches `kind` when that filter is set. Each filter is optional. A Session also has to stay in the combobox list. Publish does not create a blank `course`. Clearing the combobox and every filter restores the Recommendation. An active range includes the schedule sample when it overlaps. The list updates from the controls on the page. There is no separate Filter button. The signed-in email does not change. Filters are optional, so the two-click RSVP path in NFR-2 stays available with them cleared. The same exclusion is available from the AI schedule screen in FR-6, which reads the question instead of these fields.

FR-10: An Official Session is a department session and is either Overview or Drop-in. A Student-run Session has neither. Search can filter to Overview or to Drop-in. The filter is optional and combines with the class combobox and the other Search filters. The word Overview or Drop-in is shown on the card and on the Session screen for an Official Session. A Student-run Session is excluded while that filter is set. Publish stores no format.

FR-8: The Student can RSVP to a Session from the Session screen. The control is an explicit action labeled "RSVP". It works for Official Sessions and Student-run Sessions, including a Session this Student just published. Opening the Session does not RSVP. One RSVP per Session for the signed-in Student. After it lands, that Session counts as an Attended Session for that Student. `window.STUDY_SECTOR.now` is the demo clock `Thu 7:00 PM`. A Session is over when the end of its `when` is at or before that clock on a Mon-through-Sun timeline. An RSVP to a Session that is over shows the word "Attended" on the Session screen and on the card in the Attended list. An RSVP to a Session that is not over shows "You're going" in both places. The Student can cancel that RSVP from the same screen. Cancel removes that Session id from `study-sector.rsvps`, the Session is no longer Attended, and the RSVP button comes back. Cancel does not navigate away and does not clear `q` or the filters. A second RSVP does not store the same id twice. Sessions do not take attendance: there is no roll call, no check-in, and no headcount. The RSVP is the assumption that the Student showed up.

### NonFunctional Requirements

The PRD has no numbered NFR section. These are the quality bars and constraints it does state.

NFR-1: The deliverable is an interactive website mockup. It does not collect live university data and it does not run a model. Study Sector stops at the mockup.

NFR-2: Joining a Session means completing the RSVP, which counts as having shown up. From the opening Search screen, that RSVP lands in 4 clicks. If the path cannot be done in 4, the ceiling is 5. The direct path is two clicks: open the Session card, then activate RSVP. Publishing a Session has no click limit this sprint. Reading a Topic outline, publishing, and opening the AI schedule screen stay in FR-3, FR-4, and FR-6, and those paths are not under this cap.

NFR-3: A parsed schedule photo, a vision model, or a live university feed is not success (SM-C1). The schedule screen may read weekdays and clock times from the question. It does not read the photo.

NFR-4: The mockup must not include a live feed from Blackboard, myBama, the Capstone Center, engineering, the math center, or department PDFs; a real myBama login; a real vision model; calendar sync; messaging; payments; a roll call or check-in; a headcount; a second signed-in Student; a seeded Attended Session on first load; or interview counts. Opening a Session does not record an Attended Session. An RSVP does, because the RSVP assumes the Student showed up.

### Additional Requirements

**Starter / structural seed (Epic 1 Story 1):** Architecture does not name a third-party starter. It specifies a greenfield static site. Epic 1 Story 1 scaffolds `site/` as the document root and the release: `index.html` (`data-page=search`), `session.html` (`data-page=session`), `publish.html` (`data-page=publish`), `schedule.html` (`data-page=schedule`), `styles.css`, `seed.js` (`window.STUDY_SECTOR`), and `app.js` (read, filter, append, render). No framework and no bundler.

- AD-1: Search, Session, Publish, and Schedule are four HTML documents. Links are relative filenames, never a root-absolute path. Each document loads `styles.css`, then `seed.js`, then `app.js`, as classic scripts. Only `seed.js` assigns `window.STUDY_SECTOR`. Pages do not declare sessions of their own.
- AD-2: Publish appends one Student-run Session only after Confirm on the look-right popup. `app.js` stores appends in `sessionStorage` under `study-sector.appended` as a JSON array of Session objects, newest first. A missing key is an empty array. An append is refused unless `course`, `when`, and `where` are non-empty after trimming. `topicOutline` may be `""`. The stored object uses `kind` `Student-run`, `scheduleSample` false, `course` from the Name field, `makerEmail` copied from the signed-in constant, and an `id` not already in the fixture or the array. Appended objects are never updated after write. There is no edit path. Opening a Session and the Schedule page never write Session records. Closing the tab drops the key. The required run is `site/` as the document root of one HTTP origin. `file://` is not the required run. For FR-8, `app.js` also stores RSVP'd Session ids in `sessionStorage` under `study-sector.rsvps` as a JSON array of id strings. Those ids are the signed-in Student's Attended Sessions. A missing key is an empty array. The same id is not stored twice. Cancel removes that id. Closing the tab drops that key too. No server. Architecture spine AD-2 matches.
- AD-3: `window.STUDY_SECTOR.email` is `jlee@crimson.ua.edu`. Every page paints it. Nothing sends it anywhere.
- AD-4: The query is the `q` parameter. An empty or absent `q`, with no active FR-9 filters, renders the Recommendation. When `study-sector.rsvps` is empty, that is the append array, then fixture rows whose `scheduleSample` is not true, in fixture order. When it is non-empty, the Recommendation is the Sessions whose ids are in that array, and the heading is "Attended". A non-empty `q` is the Class combobox text. It narrows the class-name options and the Session cards to a case-insensitive substring of `course`, including the schedule sample. It does not match `topicOutline`. FR-9 adds `from`, `to`, `where`, and `kind` to that same URL. FR-10 adds `format` as `Overview` or `Drop-in`. `from` and `to` are weekday-and-time strings such as `Tue 5:00 PM`. Any one of them active applies FR-9 on top of `q`, including the schedule sample when it matches. `session.html` copies `q` and those filter parameters onto its own URL, and its Back link is `index.html` with the same parameters. A successful publish opens `index.html` with no `q` and no filter parameters. The query and the filters do not change the signed-in email.
- AD-5: Exactly one fixture row has `scheduleSample: true`. The Recommendation excludes it. Schedule renders a question field and a file field. The result area stays empty until a file is chosen. Nothing reads the file bytes. After a file is chosen, FR-6 excludes Sessions outside the schedule stated in the question. Changing the question changes that exclusion. Changing the file does not. The result includes the sentence "This match does not read the photo."
- AD-6: `kind` is `Official` or `Student-run`. Every card and the Session page render that word.
- AD-7: `when` and `where` are display strings. No page stores a `Date`. FR-9, FR-6, and the RSVP over/not-over check read `when` only to test weekday and clock time. The stored value stays the display string. Architecture spine AD-7 matches.
- AD-8: `window.STUDY_SECTOR.sessions` is exactly these rows, in this order. `makerEmail` is `""` on both Official rows. `ch101` Official Overview CH 101, Tue 5:00–8:00 PM, Lloyd 335, "Stoichiometry and limiting reactant for exam 2.", `scheduleSample` false. `math125` Student-run, no format, MATH 125, Wed 7:00–8:30 PM, Gorgas 205, "Related rates. Bring the homework set.", maker `alex@crimson.ua.edu`, `scheduleSample` false. `py211` Official Drop-in PY 211, Thu 6:00–8:00 PM, Lloyd 306, "Newton's laws problem set.", `scheduleSample` true.
- AD-9: A card links to `session.html?id=` plus that row's `id`, and adds `q`, `from`, `to`, `where`, `kind`, and `format` when those parameters are non-empty. `session.html` reads `id` and renders that row's `course`, `kind`, `format` when it is Overview or Drop-in, `when`, `where`, and `topicOutline`. An unknown `id` renders no Session. Opening does not write.
- Data formats: `id` is a stable string. `topicOutline` is a string. `makerEmail` is a Crimson email or `""`. Append order is newest first. `app.js` is the only reader and writer of `study-sector.appended` and `study-sector.rsvps`.
- Stack: browser HTML, CSS, and classic scripts. No package pin. No environment variables, no secrets, no remote provider. Any static HTTP server can host `site/`.
- Deferred, do not build: choosing which static HTTP server hosts `site/`. No token build step. Copy the DESIGN.md values into `styles.css` by hand. CSS custom properties in `styles.css` carry those tokens. No other stylesheet.

### UX Design Requirements

UX-DR1: Copy these color tokens into `styles.css` as CSS custom properties: paper `#F7F4EF`, ink `#1C1917`, muted `#5C564E`, crimson `#9E1B32`, crimson-foreground `#FFFFFF`, line `#E4DDD4`, official `#3F3A36`, student-run `#1F4B3A`, focus `#1D4ED8`. Paper is the page. Ink is text. Muted is secondary text. Crimson is the only filled action and is not used for body text. Official and student-run color the type chips only. Focus is the keyboard focus ring, not a brand color.

UX-DR2: One type family, Source Sans 3. Body is 16px, weight 400, line-height 1.5, used for the Topic outline and form text. Title is 28px, weight 600, line-height 1.2, used for the screen title. Label is 13px, weight 600, line-height 1.3, letter-spacing 0.02em, used for chips, field labels, and the signed-in Crimson email. No display serif. No all-caps sentences.

UX-DR3: Radius `sm` is 6px on buttons, fields, and chips. Radius `md` is 10px on Session cards. No pills. No circles except the focus ring.

UX-DR4: Spacing scale is 4, 8, 12, 16, and 24px. Page padding is 24px. Cards gap by 16px. No drop shadows. A Session card is paper on paper, separated by a 1px line border. The open Session is the same surface, full width, not a modal. Do not decorate the Recommendation with illustrations, gradients, or mascots.

UX-DR5: Session card title is the Session name, which is the class. The title is never blank. Under it, the card shows the Official or Student-run chip, the word Overview or Drop-in when the Session is Official, start time, location, and the Topic outline when it is not blank. The whole card is the hit target. Name, time, and location are visible without opening. Used on Search and as the AI schedule result. A Session with no name is not rendered.

UX-DR6: Button is crimson background, white text, 6px radius, 12px padding. One primary per screen. The filled actions are Publish and the control that opens the AI schedule screen.

UX-DR7: Field is paper background, ink text, 6px radius, and a line border. Every field has a visible label above the control, not placeholder-only. Error text sits under the field in crimson, at label size.

UX-DR8: Chip uses label type and a 6px radius. It shows the words Official or Student-run plus the official or student-run color. Color never carries the distinction alone. Used on cards and on the Session screen.

UX-DR9: Under the top bar, Search has a combobox labeled "Class". There is no separate Search button and no second class field. An empty field with no active filters shows the Recommendation, and the dropdown lists every class name. With no RSVPs the heading is "Recently made". With any RSVP the heading is "Attended" and the list is those Sessions. Opening the dropdown shows one option per class name, in fixture order then append order, including the schedule sample's class. Typing narrows the options to class names that contain the text, case-insensitive, and the Session cards follow those classes. The heading is the typed text. Text that appears only in the Topic outline does not match. Choosing an option sets the field to that class name. Zero matching classes shows "No sessions match that." and does not leave the Recommendation up behind that message. Clearing the field and the filters restores the Recommendation and the full class list. The sample failure text is "poetry". The Crimson email does not change.

UX-DR10: Publish form stacks four fields: Name, Start time, Location, Topic outline. Name, Start time, and Location are required. The Name is the class. Topic outline is optional and is the description. The button is labeled "Publish session". Session maker is the signed-in Crimson email and is not editable. Submit does nothing while any required field is empty, and each empty required field says what is missing under itself. An empty Name stays on the form, says the name is required, and adds nothing to Search. An empty Location stays on the form, says the location is required, and adds nothing to Search. A name that is only whitespace is empty. When the required fields are filled, Publish session opens a confirm popup titled "Look right?" that lists Name, Start time, Location, Topic outline, and Session maker. The popup has Confirm and Cancel. Confirm writes and leaves Publish. Cancel closes the popup, keeps the form values, and writes nothing. A blank Topic outline still publishes after Confirm. There is no Edit button on Publish or on the Session screen. The demo submit is name "MIS 430", Thu 4:00–5:00 PM, Gorgas 101, and "MIS 430 exam review. Bring questions." Start time uses the same `Ddd h:mm–h:mm AM/PM` pattern as the fixture so the day and time filters can read it. The card title for that Session is "MIS 430".

UX-DR11: After a successful publish, Search opens with an empty query. The new Student-run Session is first in Recently made, labeled Student-run, with Session maker `jlee@crimson.ua.edu`. A newly published Session counts as the most Recently made Session.

UX-DR12: Schedule form fields are labeled "What do you need" and "Schedule photo". The file input's accessible name is "Schedule photo". Before a file is chosen, the result area is empty. After a file is chosen, show the Sessions FR-6 keeps, plus the sentence "This match does not read the photo." Editing the question changes which Sessions remain. Replacing the file does not. A question with no weekday shows "The schedule needs a day." Do not show a spinner, a confidence score, or "Analyzing…". Use "Add your schedule photo", not "Let AI scan your week". The AI schedule screen uses the same visual system as the rest of the site. "before Thu 6:00 PM" keeps CH 101 and MATH 125 and excludes PY 211. "after Wed 8:00 PM" keeps PY 211 only.

UX-DR13: Every screen shows the signed-in Crimson email at the top right. Search, Publish, and Schedule are text links in that same bar. The current screen's link is ink. The others are crimson. Search is the only opening surface. Publish and Schedule are siblings, not steps inside Search. No login screen, no logout, no dashboard, and no sidebar.

UX-DR14: The Session screen title is the Session name, which is the class and is never blank. It also shows start time, location, the Topic outline when it is not blank, the Official or Student-run chip, the word Overview or Drop-in when the Session is Official, and the Session maker when the Session is Student-run. Back returns to the Search list the Student left and keeps the query and the filters. Opening a Session does not mark it attended. An unknown id renders no Session. The UJ-1 climax for CH 101 is Tue 5:00–8:00 PM, Lloyd 335, and "Stoichiometry and limiting reactant for exam 2."

UX-DR15: Desktop-first. Below 720px the card grid is one column and the top bar wraps so Search, Publish, and Schedule stay visible. At 720px and above, cards are two columns. Session, Publish, and the AI schedule screen stay one column at every width. A phone still reaches every surface. This is not an installed app and not an embed in a real myBama page.

UX-DR16: Focus uses the focus color and is visible on cards, links, fields, and buttons. Tab order follows the bar, then the page. There is no keyboard-shortcut layer. Ink and crimson on paper meet WCAG AA for text. Muted is large or secondary only if it still meets AA. No motion is required to understand a result.

UX-DR17: Locked microcopy is "Class", "Recently made", "Official", "Student-run", and "Topic outline". Do not use "Find your perfect study vibe", "Picked for you", "Verified", "Community", "Description", or "About". Do not show interview counts, ratings, or attendance.

UX-DR18: Visual references exist at `mockups/key-search.html`, `mockups/key-session.html`, `mockups/key-publish.html`, and `mockups/key-schedule.html`. `DESIGN.md` and `EXPERIENCE.md` win on any conflict with those mockups. There is no component library.

UX-DR19: The Session screen's one primary button is "RSVP", using the button component (crimson fill, white text). It sits with the Session facts, not on the card and not on Search. After a successful RSVP the button is replaced by "Attended" when the Session is over, or "You're going" when it is not, plus a control labeled "Cancel RSVP". The same word is on that Session's card in the Attended list. The demo clock is `Thu 7:00 PM`, so CH 101 and MATH 125 are over and PY 211 is not. That Session is an Attended Session for the signed-in Student either way. Cancel RSVP removes it and removes the word. The RSVP button comes back. Returning to Search with an empty query and no active filters shows the remaining Attended Sessions, or Recently made when none remain. The controls are keyboard-focusable with the focus ring. Activating either control does not navigate away and does not clear `q` or the filters. There is no roll-call control and no headcount. Architecture spine AD-2 and AD-3 cover the storage and demo clock.

UX-DR20: Under the Class combobox, Search has a range and two filters. The range is "From" and "To", each with a day select (Mon through Sun) and a time field. The other labels are "Location", "Type", and "Format". Type options are Any, Official, and Student-run. Format options are Any, Overview, and Drop-in. Location is a field. An empty range, an empty Location, Type Any, or Format Any means that control is off. The range applies only when From and To both have a day and a time. The list updates as the values change. There is no Filter button. When the combobox is empty and any filter is on, the heading is "Filtered" and the Recommendation is not left up behind the matches. Zero matches uses "No sessions match that." Sample results from the fixture: From Tue 5:00 PM to Tue 8:00 PM shows CH 101. From Tue 5:00 PM to Wed 9:00 PM shows CH 101 and MATH 125. From Thu 6:00 PM to Thu 8:00 PM shows PY 211. From Wed 9:00 PM to Tue 5:00 PM shows "No sessions match that." Location "Gorgas" shows MATH 125. Type Student-run shows MATH 125. Format Overview shows CH 101. Format Drop-in shows PY 211. Below 720px the controls stack in one column. They use the field component and take keyboard focus.

### FR Coverage Map

FR-1: Epic 1 — Signed-in Crimson email on every screen
FR-2: Epic 1 — Recently made Recommendation on first load; Epic 2 — Attended Recommendation after an RSVP
FR-3: Epic 1 — Open a Session and read the class name, time, location, and Topic outline
FR-4: Epic 3 — Publish a Student-run Session after confirm; no edit after publish
FR-5: Epic 1 — Official and Student-run Sessions in one search
FR-6: Epic 4 — AI schedule screen excludes Sessions outside the schedule in the question
FR-7: Epic 1 — Class combobox; typing narrows the class list and the Sessions
FR-8: Epic 2 — RSVP, which counts as having shown up, and canceling that RSVP
FR-9: Epic 1 — Filter by a From/To range, location, and Official or Student-run
FR-10: Epic 1 — Filter Official Sessions by Overview or Drop-in

## Epic List

### Epic 1: Find a Session
A signed-in Student opens Search, sees Recently made Sessions, and can read the class name, when a Session meets, where it meets, and the Topic outline when one is set. Official and Student-run Sessions are in that same list. A Class combobox lists every class, and typing narrows that list and the Sessions. Filters narrow by a From/To range, location, Official or Student-run, and Overview or Drop-in.
**FRs covered:** FR-1, FR-2 (first load), FR-3, FR-5, FR-7, FR-9, FR-10

### Epic 2: RSVP to a Session
A Student RSVPs from the Session screen in at most 4 clicks from Search (5 if 4 will not work). That RSVP is the assumption they showed up. A Session that is already over is marked Attended. One that is not over is marked You're going. The Student can cancel the RSVP from the same screen. Search then recommends the Sessions that are still Attended. Sessions do not take attendance.
**FRs covered:** FR-8, FR-2 (after an RSVP)

### Epic 3: Publish a Student-run Session
A Student publishes a Session with a required name, a start time, a required location, and an optional Topic outline. Publish session opens a confirm popup before the write. There is no edit after publish. The Session then shows in search under that name with their Crimson email as Session maker. The name is the class. No click limit.
**FRs covered:** FR-4

### Epic 4: Ask for a Session that fits
A Student opens the AI schedule screen, asks a question, uploads a photo, and sees the Sessions that fit the days and times in the question. Sessions outside that schedule are excluded. The photo is not read.
**FRs covered:** FR-6

## Epic 1: Find a Session

A signed-in Student opens Search, sees Recently made Sessions, and can read the class name, when a Session meets, where it meets, and the Topic outline when one is set. Official and Student-run Sessions are in that same list. A Class combobox lists every class, and typing narrows that list and the Sessions. Filters narrow by a From/To range, location, Official or Student-run, and Overview or Drop-in.

### Story 1.1: See Recently made Sessions

As a Student,
I want to open Study Sector already signed in and see Recently made Sessions,
So that I can find a study Session without signing in or hunting separate lists.

**Acceptance Criteria:**

**Given** `site/` is the document root of one HTTP origin
**When** the Student opens `index.html`
**Then** the page shows `jlee@crimson.ua.edu` and no login, logout, dashboard, or sidebar
**And** the top bar links Search, Publish, and Schedule, with Search in ink and the other two in crimson

**Given** the signed-in Student has no RSVPs
**When** Search loads with no `q` and no filters
**Then** the heading is "Recently made"
**And** the list is CH 101 then MATH 125, in that order
**And** PY 211 is not in the list

**Given** a Session card is on Search
**When** the Student looks at it
**Then** the title is the Session name, and that name is the class
**And** the title is never blank, and a Session with no name is not rendered
**And** the card shows the word Official or Student-run, the start time, the location, and the Topic outline
**And** CH 101 reads Official, Tue 5:00–8:00 PM, Lloyd 335, "Stoichiometry and limiting reactant for exam 2."
**And** MATH 125 reads Student-run, Wed 7:00–8:30 PM, Gorgas 205, "Related rates. Bring the homework set."

**Given** the fixture in `seed.js`
**When** `window.STUDY_SECTOR` is read
**Then** `email` is `jlee@crimson.ua.edu` and `sessions` is exactly the three architecture rows, each with a non-empty `course`, PY 211 `scheduleSample: true`, and blank `makerEmail` on both Official rows
**And** only `seed.js` assigns `window.STUDY_SECTOR`

**Given** the four documents `index.html`, `session.html`, `publish.html`, and `schedule.html`
**When** each page loads
**Then** it loads `styles.css`, then `seed.js`, then `app.js`, sets `data-page` to `search`, `session`, `publish`, or `schedule`, and paints the Crimson email
**And** links are relative filenames
**And** `styles.css` holds the DESIGN.md color, type, radius, and spacing tokens, with Source Sans 3, no drop shadows, and a 1px line border on cards
**And** below 720px the cards are one column and the top bar wraps with all three links visible
**And** at 720px and above the cards are two columns
**And** focus is visible on links and cards using the focus color

### Story 1.2: Read a Session

As a Student,
I want to open a Session and read its name, time, location, and Topic outline,
So that I know whether I can go.

**Acceptance Criteria:**

**Given** Recently made is showing
**When** the Student activates the CH 101 card
**Then** the whole card is the hit target and `session.html?id=ch101` opens
**And** the title is "CH 101"
**And** the page shows Official, Tue 5:00–8:00 PM, Lloyd 335, and "Stoichiometry and limiting reactant for exam 2."
**And** no Session maker is shown

**Given** the Student activates the MATH 125 card
**When** `session.html?id=math125` opens
**Then** the title is "MATH 125"
**And** the page shows Student-run, Wed 7:00–8:30 PM, Gorgas 205, and "Related rates. Bring the homework set."
**And** the Session maker is `alex@crimson.ua.edu`

**Given** `session.html` is opened with an unknown `id`
**When** the page loads
**Then** no Session is rendered
**And** `jlee@crimson.ua.edu` is still shown

**Given** the Student is on a Session
**When** they activate Back
**Then** Search is shown again
**And** opening the Session did not write `sessionStorage` and did not RSVP

**Given** the Session page at any width
**When** it is shown
**Then** the content is one column on the same full-width surface, not a modal
**And** focus is visible on Back

### Story 1.3: Narrow by class

As a Student,
I want a dropdown of every class, and to narrow it by typing,
So that I can pick a class without scanning the whole list.

**Acceptance Criteria:**

**Given** Search is showing Recently made
**When** the Student opens the combobox labeled "Class"
**Then** the options are "CH 101", "MATH 125", and "PY 211", in that order
**And** the Session cards stay CH 101 then MATH 125 until the Student types or chooses
**And** there is no Search button and no second class field

**Given** the Student types "CH"
**When** the list updates
**Then** the only dropdown option is "CH 101"
**And** the only Session card is CH 101
**And** the heading is "CH"
**And** `jlee@crimson.ua.edu` is unchanged
**And** the text is the `q` parameter

**Given** the Student types "math"
**When** the list updates
**Then** the only dropdown option is "MATH 125"
**And** the only Session card is MATH 125

**Given** the Student types "py"
**When** the list updates
**Then** the dropdown option is "PY 211"
**And** the PY 211 card is shown, because a narrowed class list includes the schedule sample

**Given** the Student chooses "CH 101" from the dropdown
**When** the option is selected
**Then** the field reads "CH 101"
**And** the only Session card is CH 101

**Given** the Student types "limiting"
**When** the list updates
**Then** the dropdown has no options
**And** the page says "No sessions match that."
**And** CH 101 is not shown, because the combobox does not read the Topic outline

**Given** the Student clears the field
**When** `q` is empty
**Then** the dropdown lists all three classes again
**And** the heading is "Recently made"
**And** the cards are CH 101 then MATH 125

**Given** the Student opens CH 101 while `q` is "CH"
**When** the Session page loads
**Then** its URL keeps `q=CH`
**And** Back returns to `index.html?q=CH` with CH 101 still the only card

### Story 1.4: Filter by a time range, location, and type

As a Student,
I want to set the span of the week I can attend, plus a location and Official or Student-run,
So that Sessions outside that span drop off the list.

**Acceptance Criteria:**

**Given** Search is showing Recently made
**When** the page loads
**Then** From, To, Location, and Type sit under the Class combobox
**And** From and To each have a day select and a time field, and both are empty
**And** Type is Any
**And** there is no Filter button

**Given** the Student sets From to Tue 5:00 PM and To to Tue 8:00 PM
**When** the list updates
**Then** the heading is "Filtered"
**And** the only card is CH 101
**And** the URL has `from=Tue 5:00 PM` and `to=Tue 8:00 PM`

**Given** the Student sets To to Wed 9:00 PM and leaves From at Tue 5:00 PM
**When** the list updates
**Then** the cards are CH 101 and MATH 125

**Given** the Student sets From to Thu 6:00 PM and To to Thu 8:00 PM
**When** the list updates
**Then** the only card is PY 211

**Given** the Student sets From to Wed 9:00 PM and To to Tue 5:00 PM
**When** the list updates
**Then** the page says "No sessions match that."

**Given** only From is filled
**When** the list updates
**Then** the range does not apply
**And** the cards stay CH 101 then MATH 125

**Given** the Student clears the range and types "Gorgas" in Location
**When** the list updates
**Then** the only card is MATH 125

**Given** the Student clears Location and sets Type to Student-run
**When** the list updates
**Then** the only card is MATH 125

**Given** the Class field is "CH" and the range is Thu 6:00 PM to Thu 8:00 PM
**When** the list updates
**Then** the page says "No sessions match that."

**Given** a Session `when` is not `Ddd h:mm–h:mm AM/PM`
**When** the range is active
**Then** that Session is excluded

**Given** the Student clears the range, Location, Type, and the Class field
**When** the URL has no `q`, `from`, `to`, `where`, or `kind`
**Then** the heading is "Recently made"
**And** the cards are CH 101 then MATH 125

**Given** the Student opens CH 101 while the range is Tue 5:00 PM to Tue 8:00 PM
**When** the Session page loads
**Then** Back returns to Search with that range still set and CH 101 still the only card
**And** `jlee@crimson.ua.edu` is unchanged

**Given** the viewport is below 720px
**When** Search is shown
**Then** the controls stack in one column
**And** each control has a visible label and a visible focus ring

### Story 1.5: Filter department sessions by Overview or Drop-in

As a Student,
I want to filter department sessions by Overview or Drop-in,
So that I can tell a review session from a drop-in.

**Acceptance Criteria:**

**Given** Search is showing Recently made
**When** the page loads
**Then** a Format select sits with the other filters
**And** its options are Any, Overview, and Drop-in
**And** Any is selected
**And** the CH 101 card shows the word Overview
**And** the MATH 125 card does not show Overview or Drop-in

**Given** the Student sets Format to Overview
**When** the list updates
**Then** the heading is "Filtered"
**And** the only card is CH 101
**And** the URL has `format=Overview`

**Given** the Student sets Format to Drop-in
**When** the list updates
**Then** the only card is PY 211
**And** that card shows the word Drop-in

**Given** the Student sets Format to Overview and Type to Student-run
**When** the list updates
**Then** the page says "No sessions match that."

**Given** the Student opens CH 101
**When** the Session screen loads
**Then** it shows Official and Overview
**And** it does not show a Session maker

**Given** the Student opens MATH 125
**When** the Session screen loads
**Then** it shows Student-run and the Session maker
**And** it does not show Overview or Drop-in

**Given** the Student opens CH 101 while Format is Overview
**When** they activate Back
**Then** Search still has Format set to Overview and CH 101 is still the only card

**Given** the Student clears Format
**When** the other filters and the Class field are also clear
**Then** the heading is "Recently made"
**And** the cards are CH 101 then MATH 125

## Epic 2: RSVP to a Session

A Student RSVPs from the Session screen in at most 4 clicks from Search (5 if 4 will not work). That RSVP is the assumption they showed up. A Session that is already over is marked Attended. One that is not over is marked You're going. The Student can cancel the RSVP from the same screen. Search then recommends the Sessions that are still Attended. Sessions do not take attendance.

### Story 2.1: RSVP from the Session screen

As a Student,
I want to RSVP to a Session I opened, and cancel that RSVP if I change my mind,
So that I am counted as going only while I still mean to go.

**Acceptance Criteria:**

**Given** the Student opens CH 101 from Search
**When** the Session screen loads
**Then** the primary button reads "RSVP"
**And** it is a crimson button with white text, on the Session screen, not on the card
**And** `study-sector.rsvps` is still missing or empty
**And** `window.STUDY_SECTOR.now` is `Thu 7:00 PM`
**And** the path from Search was one click

**Given** the Student activates RSVP on CH 101
**When** the RSVP lands
**Then** the button is replaced by the word "Attended" and a control labeled "Cancel RSVP"
**And** the page does not navigate away
**And** `q` and the filters stay as they were
**And** `study-sector.rsvps` is a JSON array containing `ch101` once
**And** that was the second click from Search

**Given** the Student activates Cancel RSVP
**When** the cancel lands
**Then** the RSVP button is back
**And** "Attended" is gone
**And** `study-sector.rsvps` does not contain `ch101`
**And** the page does not navigate away

**Given** the Student RSVPs to CH 101 again
**When** the RSVP lands
**Then** `study-sector.rsvps` contains `ch101` once
**And** the screen shows "Attended"

**Given** the Student opens PY 211 and activates RSVP
**When** the RSVP lands
**Then** the screen shows "You're going" and "Cancel RSVP"
**And** it does not show "Attended", because Thu 6:00–8:00 PM has not ended at Thu 7:00 PM
**And** `study-sector.rsvps` contains `ch101` and `py211`

**Given** the Student opens a Session and does not activate RSVP
**When** they go Back
**Then** `study-sector.rsvps` is unchanged

**Given** `session.html` has an unknown `id`
**When** the page loads
**Then** no RSVP button and no Cancel RSVP control are shown

**Given** the Session screen
**When** the Student looks for attendance
**Then** there is no roll call, no check-in, and no headcount
**And** both controls have a visible focus ring

### Story 2.2: See Attended Sessions on Search

As a Student,
I want Search to show the Sessions I RSVP'd to, and to mark the ones that are already over,
So that I can see where I am counted as having shown up.

**Acceptance Criteria:**

**Given** the Student has RSVP'd to CH 101 and no other Session
**When** Search loads with an empty Class field and no filters
**Then** the heading is "Attended"
**And** the only card is CH 101
**And** that card shows the word "Attended"
**And** Recently made is not left up behind that list

**Given** the Student has also RSVP'd to PY 211, and that RSVP is the newer one
**When** Search loads with an empty Class field and no filters
**Then** the cards are PY 211 then CH 101
**And** PY 211 shows "You're going"
**And** CH 101 shows "Attended"

**Given** the Attended list is showing
**When** the Student sets Format to Overview
**Then** the only card is CH 101
**And** it still shows "Attended"

**Given** the Attended list is showing
**When** the Student types "py" in Class
**Then** the only card is PY 211
**And** it shows "You're going"

**Given** the Student cancels the RSVP for CH 101 and for PY 211
**When** Search loads with an empty Class field and no filters
**Then** the heading is "Recently made"
**And** the cards are CH 101 then MATH 125
**And** neither card shows "Attended" or "You're going"

**Given** the Student RSVPs to CH 101 while Format is Overview
**When** they activate Back
**Then** Format is still Overview
**And** the card shows "Attended"

## Epic 3: Publish a Student-run Session

A Student publishes a Session with a required name, a start time, a required location, and an optional Topic outline. Publish session opens a confirm popup before the write. There is no edit after publish. The Session then shows in search under that name with their Crimson email as Session maker. The name is the class. No click limit.

### Story 3.1: Publish a Student-run Session

As a Student,
I want to publish a Session after confirming the details, and not edit it later,
So that what hits Search is what I meant to post.

**Acceptance Criteria:**

**Given** the Student opens Publish from the top bar
**When** `publish.html` loads
**Then** the fields are Name, Start time, Location, and Topic outline, stacked in that order
**And** the button reads "Publish session" and is crimson with white text
**And** Session maker is shown as `jlee@crimson.ua.edu` and is not editable
**And** there is no Format control and no Edit control
**And** Publish is ink in the top bar, Search and Schedule are crimson

**Given** Name, Start time, or Location is blank or only whitespace
**When** the Student activates Publish session
**Then** the confirm popup does not open
**And** nothing is written to `study-sector.appended`
**And** each empty required field shows what is missing under itself in crimson
**And** an empty Location says the location is required
**And** a blank Topic outline alone does not block the popup

**Given** Name is "MIS 430", Start time is "Thu 4:00–5:00 PM", Location is "Gorgas 101", Topic outline is "MIS 430 exam review. Bring questions."
**When** the Student activates Publish session
**Then** a popup titled "Look right?" opens
**And** it lists those four values and Session maker `jlee@crimson.ua.edu`
**And** it has Confirm and Cancel
**And** `study-sector.appended` is still unchanged

**Given** that popup is open
**When** the Student activates Cancel
**Then** the popup closes
**And** the form keeps those values
**And** nothing is written to `study-sector.appended`
**And** Search is not opened

**Given** that popup is open again with the same values
**When** the Student activates Confirm
**Then** `study-sector.appended` is a JSON array whose first object has `course` "MIS 430", `when` "Thu 4:00–5:00 PM", `where` "Gorgas 101", `topicOutline` "MIS 430 exam review. Bring questions.", `kind` "Student-run", `scheduleSample` false, `makerEmail` `jlee@crimson.ua.edu`, and an `id` not already in the fixture or the array
**And** that object has no `format`
**And** `index.html` opens with no `q`, `from`, `to`, `where`, `kind`, or `format`

**Given** that publish just succeeded and there are no RSVPs
**When** Search loads
**Then** the heading is "Recently made"
**And** the first card is MIS 430, labeled Student-run, Thu 4:00–5:00 PM, Gorgas 101, with that Topic outline
**And** CH 101 and MATH 125 follow
**And** the Class combobox options include "MIS 430"

**Given** the Student opens the MIS 430 card
**When** `session.html` loads with that new `id`
**Then** the title is "MIS 430"
**And** the page shows Student-run, the Session maker `jlee@crimson.ua.edu`, and no Overview or Drop-in
**And** there is no Edit control
**And** the RSVP button is shown and no RSVP was written by publishing

**Given** Name is "MIS 430", Start time and Location are filled, Topic outline is blank, and Confirm is activated
**When** the write lands
**Then** the stored `topicOutline` is `""`
**And** the Search card shows no Topic outline text

**Given** Publish at any width
**When** it is shown
**Then** the form is one column
**And** every field has a visible label above the control
**And** focus is visible on fields, Publish session, and the popup controls

## Epic 4: Ask for a Session that fits

A Student opens the AI schedule screen, asks a question, uploads a photo, and sees the Sessions that fit the days and times in the question. Sessions outside that schedule are excluded. The photo is not read.

### Story 4.1: Exclude Sessions outside the schedule in the question

As a Student,
I want to upload a schedule photo and type when I am free,
So that Sessions outside that window drop off and I can see what still fits.

**Acceptance Criteria:**

**Given** the Student opens Schedule from the top bar
**When** `schedule.html` loads
**Then** the fields are labeled "What do you need" and "Schedule photo"
**And** the file input's accessible name is "Schedule photo"
**And** the result area is empty
**And** there is no spinner, confidence score, or "Analyzing…"
**And** the copy says "Add your schedule photo", not "Let AI scan your week"
**And** Schedule is ink in the top bar, Search and Publish are crimson
**And** `jlee@crimson.ua.edu` is shown

**Given** no file is chosen
**When** the Student types in "What do you need"
**Then** the result area stays empty
**And** nothing reads the question for exclusion yet

**Given** the Student chooses any image file
**When** the file is chosen and the question is empty
**Then** the result area shows "The schedule needs a day."
**And** no Session cards are shown
**And** the sentence "This match does not read the photo." is shown
**And** the file bytes are not read

**Given** a file is chosen and the question is "before Thu 6:00 PM"
**When** the list updates
**Then** the cards are CH 101 and MATH 125
**And** PY 211 is not shown
**And** "This match does not read the photo." is still shown

**Given** a file is chosen and the question is "after Wed 8:00 PM"
**When** the list updates
**Then** the only card is PY 211
**And** CH 101 and MATH 125 are not shown

**Given** a file is chosen and the question is "Thu"
**When** the list updates
**Then** the only card is PY 211

**Given** a file is chosen and the question is "from Tue 5:00 PM to Wed 9:00 PM"
**When** the list updates
**Then** the cards are CH 101 and MATH 125
**And** PY 211 is not shown

**Given** a file is chosen and the question is "before Thu 6:00 PM"
**When** the Student replaces the file with a different image and leaves the question alone
**Then** the cards stay CH 101 and MATH 125
**And** swapping the file does not change which Sessions remain

**Given** a file is chosen and the question is "before Thu 6:00 PM"
**When** the Student changes the question to "after Wed 8:00 PM"
**Then** the only card is PY 211

**Given** a file is chosen and the result shows PY 211
**When** the Student activates that card
**Then** `session.html?id=py211` opens
**And** opening it does not write `sessionStorage`

**Given** Schedule at any width
**When** it is shown
**Then** the form and results are one column
**And** every field has a visible label
**And** focus is visible on the fields and any Session cards

