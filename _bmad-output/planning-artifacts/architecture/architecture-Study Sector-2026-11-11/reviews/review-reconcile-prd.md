---
title: "PRD reconciliation: Study Sector spine"
status: review
created: 2026-11-11
updated: 2026-11-11
verdict: gaps
inputs:
  - _bmad-output/planning-artifacts/prds/prd-Study Sector-2026-11-11/prd.md
  - _bmad-output/planning-artifacts/prds/prd-Study Sector-2026-11-11/addendum.md
  - _bmad-output/planning-artifacts/architecture/architecture-Study Sector-2026-11-11/ARCHITECTURE-SPINE.md
---

# PRD reconciliation: Study Sector spine

**Verdict: gaps.**

Test: a miss counts only when two implementers can obey every AD, the consistency conventions, and the structural seed and still break a PRD or addendum obligation. Product decisions the spine already forces are treated as inherited, even when the spine never repeats the PRD sentence. The spine was not edited.

The addendum is in scope. Its header says it is mechanism. Where the PRD journey states the same constraint (the photo is not read), the constraint is a requirement. Where the addendum only permits a fake (Student-run rows may live in the fixture), permission is not a requirement.

## Inherited

These PRD outcomes are already forced. They are not findings.

- **FR-1.** The opening screen shows a signed-in Crimson email and there is no login. AD-3 paints one seed constant on every page and rules out a login form, a token, and a myBama request.
- **FR-2, this sprint's visible branch.** An empty query renders the Recommendation in Recently made order (AD-4). Opening a Session does not write (AD-2), so the mockup cannot record an Attended Session because the reviewer opened it (non-goal, and the glossary fact that attendance is not "opened"). One constant email means the reviewer does not switch profiles. The unshown Attended-Session branch is not a dropped rule: this sprint's testable consequences are "no Attended Sessions" and "previews are Recently made Sessions," and AD-4 already produces that screen. Encoding the unused branch would not change a build that obeys the spine.
- **FR-4, the hop back to search.** The only write is one Student-run append under `study-sector.appended`. Every page reads the fixture plus that key. A new append is placed first. One HTTP origin makes the publish-then-search hop work. `file://` is rejected because it would split that origin. Surviving a closed tab is deferred, and the PRD does not require it.
- **FR-4, one form.** Publish is one document (AD-1). The append is a Student-run Session (AD-2), so a TA does not get a second publish path and an Official Session is not created on the form.
- **FR-5, the label.** `kind` is the word `Official` or `Student-run`, rendered on every card and on the Session page (AD-6).
- **FR-6, the inert sample.** Schedule is its own document (AD-1). Exactly one seed row has `scheduleSample: true`. Search keeps it out of the Recommendation. After a file is chosen, Schedule renders that row and no other (AD-5). Changing which file, once a control exists, cannot switch Sessions.
- **FR-7, the match.** A query is a case-insensitive substring of `topicOutline` against the fixture plus appends. Empty restores the Recommendation. The query cannot change the signed-in email (AD-4). Case-insensitivity is tighter than the PRD's "contains that text" and does not drop a PRD obligation.
- **Non-goals that the stack already kills.** No server, no second store, no remote provider, no secrets. That covers a live feed, a real myBama login, a hosted vision model, and a production service. `when` and `where` stay display strings (AD-7), so the mockup does not grow calendar math.
- **Addendum, the fixed email.** The signed-in Crimson email is a constant painted on the screen (AD-3).

Jordan's name, a specific address string, the `course` field, and effort sizes are not PRD screen requirements. `course` is a spine field the PRD never asks for. Omission bans the spine never tempts (interview counts, messaging, booking, payments) are not findings: obeying the ADs does not push an implementer to add them.

## Findings

### 1. Demo seed fact — the only required Session is the one search hides

**PRD.** FR-2: the opening previews are Recently made Sessions. UJ-1: Jordan opens one. Glossary: a Recently made Session is "created more recently than the others," and an Official Session is a seeded TA or department Session, "Not published through the form." FR-5: from the same search the reviewer can open an Official Session and a Student-run Session, and neither lacks a start time, a location, or a Topic outline. Addendum: Official Sessions and Recently made order are seed content. SM-1 starts by opening a Session and reading its time and location.

**Spine.** AD-5 requires exactly one `scheduleSample: true` row and removes it from the Recommendation. The convention says array order *is* Recently made order. Nothing requires a second row.

**How both implementers still fail.** `seed.js` can contain only the schedule sample. Search then has an empty Recommendation, so UJ-1 and FR-2 have nothing to open. Official cannot be recovered later: AD-2's only write is a Student-run append. A Student-run row in the initial fixture is not the miss. The publish append can be the Student-run Session FR-5 opens; the addendum allows seeding those rows and does not require them before publish.

**Closes when.** The fixture contains more than one Session with `scheduleSample` not true, so "the others" exists, in Recently made order, each with non-empty `when`, `where`, and `topicOutline`. At least one of those rows is `kind: "Official"`. The schedule sample is an additional row, not the only Official row.

### 2. Success click — the opened Session does not have to show its facts

**PRD.** FR-3: the reviewer opens a Session and sees start time, location, and Topic outline, for Official and Student-run alike. FR-4: the new Session shows the signed-in Crimson email as Session maker. Glossary: a Session is a meeting with those three facts; the outline is what a Student reads before they go. SM-1: open a Session and read time and location; read a Topic outline. FR-6: the schedule screen shows a Session.

**Spine.** AD-6 forces the kind *word* onto every card and onto `session.html`. AD-7 says `when` and `where` are the display strings and that no page parses them. The convention names `topicOutline` and `makerEmail` as fields. AD-2 says every page reads the fixture plus the append key. No rule says `session.html` paints the row the search card opened, and no rule says a painted Session includes `when`, `where`, `topicOutline`, or `makerEmail`. AD-5 "renders that record" on Schedule has the same hole: the record can render as a kind word.

**How both implementers still fail.** `session.html` can render `kind` for a hardcoded row, ignore the card that was opened, and omit time, location, outline, and maker. Schedule can do the same with the flagged row. AD-6 and AD-7 still hold. FR-3, the first two SM-1 clicks, FR-4's "shows," and FR-6's "a Session" fail. The URL scheme can differ; the obligation is the clicked row's facts, not a query-string design.

**Closes when.** Search can open the Session document on the row that was chosen. That document paints `when`, `where`, and `topicOutline`, plus `makerEmail` on a Student-run row. The Schedule record paints the same three facts.

### 3. Constraint — publish can store a blank Student-run Session

**PRD.** FR-4: the form will not submit without a start time, a location, and a Topic outline. The new Session records the signed-in Crimson email as Session maker and shows it.

**Spine.** AD-2 allows the append and does not constrain its fields. The convention says `makerEmail` is "a Crimson email or empty for Official," which still allows a Student-run address other than the seed constant. AD-3 paints the constant and does not copy it onto the append. "Nothing sends it anywhere" blocks a login request (see Prevents). It does not stamp the Session.

**How both implementers still fail.** Publish can append `{ id, kind: "Student-run" }` with empty `when`, `where`, `topicOutline`, and `makerEmail`, or with a maker address that is not the painted constant. Search will show that row (finding 1's hop did land). FR-4's refusal and FR-4's maker both fail.

**Closes when.** The write is refused unless `when`, `where`, and `topicOutline` are non-empty. The append's `makerEmail` is the seed constant.

### 4. Success click and constraint — Schedule can skip the question, skip the upload, and read the photo

**PRD.** UJ-3: Jordan types a question, uploads a photo, sees a Session that fits and is not on the opening Recommendation, and nothing reads the photo. FR-6 consequences: the reviewer can see the question, the upload, and a Session; changing the question or the image does not change which Session is shown. SM-1: open the AI schedule screen, upload an image, and see that Session. Addendum: "The image is not read." Non-goal: a real vision model. SM-C1: a parsed schedule photo is not success.

**Spine.** The exclusion and the single flagged row landed (AD-5). The Prevents line names the question and the file. The Rule's rendering clause is conditional: "After a file is chosen." Nothing requires a question control or a file control to exist. "No remote provider" blocks a hosted model. It does not block the page from interpreting the file locally.

**How both implementers still fail.** `schedule.html` can paint the flagged row on load, with no question and no file input. The "after a file is chosen" sentence never applies, so AD-5 holds, and the reviewer cannot upload or change an image. A second build can add the file input, OCR or preview the bytes, and still render the same row. UJ-3, the FR-6 "see the question" consequence, SM-1's upload click, and "the image is not read" fail. The Session shown, once a file is chosen, is already pinned; that half is not the miss.

**Closes when.** Schedule offers a question input and a file input, renders only the flagged record, and does not interpret the file into a choice or a parsed schedule. Reachability is part of the same click: a reviewer who is on Search can open Schedule without being handed a filename. The spine's file list does not require that link.

### 5. Constraint — the query match has no control

**PRD.** FR-7: a typed query narrows Sessions to Topic outlines that contain the text. Clearing it restores the Recommendation. The query does not change the signed-in email.

**Spine.** AD-4 binds the match, the empty-query result, and the email. It never says `index.html` has a text control.

**How both implementers still fail.** Search can paint the Recommendation and accept no text. The match rule is idle and still true. The email half holds. The first two FR-7 consequences do not.

**Closes when.** Search has a text control whose value is that match, and an empty value is the Recommendation path AD-4 already specifies.
