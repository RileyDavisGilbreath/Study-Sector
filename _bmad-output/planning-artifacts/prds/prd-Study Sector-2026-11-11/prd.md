---
title: "PRD: Study Sector"
status: final
created: 2026-11-11
updated: 2026-11-18
---

# PRD: Study Sector

## 0. Document Purpose

This PRD is for the MIS430 team and for the UX, architecture, and epic workflows that follow. It states what the Study Sector mockup must show. It builds on the final product brief and does not retell the interviews. Original story wording and effort sizes stay in the brief addendum. Vocabulary is fixed in the Glossary. Features group the Functional Requirements. Inferences from the fast-path draft were confirmed and are no longer tagged.

**Authoritative implementable detail** for search matching, publish fields, RSVP, filters, and schedule exclusion lives in `epics.md` and the architecture spine. This PRD was reconciled to those on 2026-11-18.

## 1. Vision

Study Sector is a website mockup for a University of Alabama Student who cannot find a study Session. Official Sessions and Student-run Sessions sit in one search. The site opens on that search, already signed in with the Student's Crimson email, because the product is meant to live on myBama.

The mockup has to make four stories clickable. It does not collect live university data, and it does not run a model. Study Sector stops at the mockup.

## 2. Target User

### 2.1 Jobs To Be Done

- Find a Session that already exists and learn when it meets, where it meets, and what the Topic outline covers when one is set.
- Publish a Student-run Session so classmates arrive knowing the class, time, and place, and so the Session maker can add a Topic outline when they have one.
- See a Recommendation first: Sessions this Student has RSVP'd to (Attended), or Recently made Sessions when they have none.
- Ask for a Session that fits a tight week, and see the AI schedule screen exclude Sessions outside the days and times in the question. The photo is not read.

### 2.2 Non-Users (v1)

- Anyone without a Crimson email.
- Faculty and staff as a separate role. A TA does not get a different publish flow.
- The public. This is not a campus-wide service.

### 2.3 Key User Journeys

The graded path is one sample Student, Jordan, who has attended no Sessions on first load. The opening Recommendation is Recently made Sessions. Jordan's path below is the agreed demo.

**UJ-1. Jordan sees a Session they can actually go to.**

Jordan opens the mockup already signed in. The search screen recommends Recently made Sessions. Jordan opens one and reads the class name, start time, location, and Topic outline when it is set. Jordan can narrow by Class and filter by time range, location, Official or Student-run, and Overview or Drop-in.

**UJ-2. Jordan publishes a Session.**

Jordan fills Name (the class), start time, and location. Topic outline is optional. Publish session opens a confirm popup. Confirm writes the Session with Jordan's Crimson email as Session maker; Cancel writes nothing. There is no edit after publish. The Session then appears in search.

**UJ-3. Jordan tries the schedule screen.**

Jordan opens the AI schedule screen, types a question, and uploads a photo of a schedule. After a file is chosen, the screen shows Sessions that fit the weekdays and clock times in the question, and excludes the rest. Nothing reads the photo. Changing the question changes which Sessions remain. Changing the file does not.

**UJ-4. Jordan RSVPs.**

Jordan opens a Session and activates RSVP. That Session counts as Attended for Jordan. A Session that is already over shows "Attended"; one that is not shows "You're going". Jordan can cancel the RSVP. Search then recommends the Sessions still RSVP'd.

## 3. Glossary

- **Student** — A UA student identified by a Crimson email. The only person who searches or publishes in this mockup.
- **Crimson email** — The Student's identity. Search and publish both use it. The mockup shows it as already signed in.
- **Session** — One study meeting with a name (the class), a start time, a location, and an optional Topic outline.
- **Official Session** — A seeded TA or department Session. The screen labels it Official. It is Overview or Drop-in. Not published through the form in this mockup.
- **Student-run Session** — A Session a Student publishes. The screen labels it Student-run. It has no Overview or Drop-in format.
- **Topic outline** — The optional description of what the Session covers. May be blank (`""`). A Student reads it before they go when it is set.
- **Session maker** — The Student who publishes a Student-run Session. Their Crimson email is stored on that Session. Covers a classmate host and a student acting as a tutor. Same form either way.
- **Attended Session** — A Session the signed-in Student has RSVP'd to. Opening a Session does not create one; RSVP does. The RSVP is the assumption the Student showed up.
- **Recently made Session** — Sessions shown when the signed-in Student has no RSVPs: appended publishes first, then fixture rows that are not the schedule sample.
- **Recommendation** — The previews on the opening search screen when Class and filters are clear. Attended Sessions when the Student has any RSVP. Otherwise Recently made Sessions.
- **AI schedule screen** — A separate screen with a question and a schedule-image upload. After a file is chosen, it excludes Sessions whose day and time fall outside the schedule stated in the question. The image bytes are never read.

## 4. Features

### 4.1 Signed-in search

**Description:** The mockup opens on search. The Student is already signed in, and their Crimson email is visible. There is no login screen. The opening Recommendation follows the Attended Session rule. Realizes UJ-1.

The graded path uses that one Student. On first load the reviewer sees Recently made Sessions. A Class combobox lists every class name; typing narrows class names and Session cards by `course`, not by Topic outline. Filters narrow by From/To range, location, Official or Student-run, and Overview or Drop-in.

**Functional Requirements:**

#### FR-1: Already signed in

The mockup shows the Student already signed in with a Crimson email. Realizes UJ-1.

**Consequences (testable):**

- A reviewer sees a Crimson email on the opening screen.
- The reviewer never has to sign in.

**Out of Scope:**

- A real myBama login.

#### FR-2: Opening Recommendation

The opening search shows the Recommendation for the signed-in Student. On first load that Student has no Attended Sessions, so the previews are Recently made Sessions. There is no second Student and no seeded Attended Session. An RSVP is an Attended Session for that Student. Once any RSVP exists, the Recommendation is those Attended Sessions. Realizes UJ-1 and UJ-4.

**Consequences (testable):**

- With no RSVPs and no Class/filters, the heading is "Recently made" and the schedule sample is excluded.
- After any RSVP, with Class and filters clear, the heading is "Attended" and the list is those Sessions.

**Out of Scope:**

- A second signed-in Student.
- A seeded Attended Session on first load.

#### FR-3: Read a Session

The Student can open a Session and read its name, start time, location, and Topic outline. The name is the class and is never blank. The Topic outline can be blank. Official Sessions and Student-run Sessions use the same facts. Realizes UJ-1.

**Consequences (testable):**

- Name, time, and location are visible for that Session.
- Topic outline is shown when it is not blank.
- Official and Student-run use the same fact fields.

#### FR-7: Class combobox

Search has a Class combobox. It lists every class name, one option per name, including a class that is only on the schedule sample. Typing narrows that list to class names that contain the text, case-insensitive. The Session cards follow the classes still in the list. The Topic outline is not matched. An empty field restores the full class list and the Recommendation when filters are also clear. The signed-in Crimson email does not change. Realizes UJ-1.

**Consequences (testable):**

- Typing a class substring narrows options and cards by class name.
- Text that appears only in a Topic outline does not match.
- Clearing Class and filters restores the Recommendation.

#### FR-9: Search filters

On Search, the Student can filter Sessions by a From/To range, location, and Official or Student-run. Class narrowing is the FR-7 combobox, not a second field. The range is weekday and time. Both ends are required before the range applies. Location is a case-insensitive substring of `where`. Official or Student-run matches `kind` when that filter is set. Each filter is optional. The list updates from the controls on the page. There is no separate Filter button. Realizes UJ-1.

**Consequences (testable):**

- Sample fixture ranges and filters match the epics acceptance criteria.
- Clearing the combobox and every filter restores the Recommendation.
- Filters are optional, so the two-click RSVP path stays available with them cleared.

#### FR-10: Overview or Drop-in

An Official Session is a department session and is either Overview or Drop-in. A Student-run Session has neither. Search can filter to Overview or to Drop-in. The word Overview or Drop-in is shown on the card and on the Session screen for an Official Session. Publish stores no format. Realizes UJ-1.

**Consequences (testable):**

- Format Overview shows Official Overview Sessions only.
- Format Drop-in shows Official Drop-in Sessions only.
- Student-run Sessions are excluded while that filter is set.

### 4.2 Publish a Session

**Description:** A Student publishes a Student-run Session on the same form a tutor would use. Name, start time, and location are required. Topic outline is optional. Publish session opens a confirm popup before the write. There is no edit after publish. The Session maker's Crimson email is stored on it. Official Sessions stay seeded and appear in the same search. Realizes UJ-2.

**Functional Requirements:**

#### FR-4: Publish

The Student can publish a Student-run Session with a name, a start time, and a location. The name is the class. The form will not open the confirm popup while name, start time, or location is blank (whitespace alone is blank). Topic outline is optional; a blank Topic outline is stored as `""`. After the required fields are filled, Publish session opens a confirm popup. Confirm writes the Session. Cancel closes the popup and writes nothing. There is no edit after publish. The new Session shows that name, shows the signed-in Crimson email as Session maker, and is visible in search after publish. Realizes UJ-2.

**Consequences (testable):**

- Empty Name, start time, or Location blocks the popup and writes nothing.
- A blank Topic outline alone does not block publish after Confirm.
- After Confirm, the Session appears in search labeled Student-run with the signed-in maker email.

#### FR-5: Seeded Official Sessions

Seeded Official Sessions and Student-run Sessions appear in the same search. Each is labeled Official or Student-run. Every Session has a non-empty name, a start time, and a location. The Topic outline is the description under that name and may be blank on a published Session.

**Consequences (testable):**

- A reviewer can open an Official Session and a Student-run Session from the same search.
- The screen labels each one Official or Student-run.
- Neither Official seed is missing a name, start time, or location.

### 4.3 AI schedule demonstration

**Description:** A separate screen lets the Student ask when they are free and upload a schedule photo. After a file is chosen, Sessions outside the schedule stated in the question are excluded. The photo is not read. Realizes UJ-3.

**Functional Requirements:**

#### FR-6: Exclude Sessions outside the schedule in the question

The Student can enter a question and upload an image. The screen excludes Sessions whose day and time fall outside the schedule in the question. The question is read for weekdays and clock times only. The image is not read. Changing the question changes which Sessions are excluded. Changing the image does not. A question with no weekday excludes nothing and says the schedule needs a day. Realizes UJ-3.

**Consequences (testable):**

- The screen is separate from search.
- Result area stays empty until a file is chosen.
- "before Thu 6:00 PM" keeps CH 101 and MATH 125 and excludes PY 211.
- "after Wed 8:00 PM" keeps PY 211 only.
- The sentence "This match does not read the photo." is shown after a file is chosen.

### 4.4 RSVP

**Description:** The Student RSVPs from the Session screen. That RSVP counts as having shown up. Realizes UJ-4 and NFR click path.

**Functional Requirements:**

#### FR-8: RSVP

The Student can RSVP to a Session from the Session screen. The control is labeled "RSVP". It works for Official and Student-run Sessions, including a Session this Student just published. Opening the Session does not RSVP. One RSVP per Session for the signed-in Student. After it lands, that Session counts as an Attended Session. A Session that is over shows "Attended"; one that is not shows "You're going". The Student can cancel that RSVP from the same screen. Sessions do not take attendance: no roll call, check-in, or headcount. Realizes UJ-4.

**Consequences (testable):**

- Path from Search to RSVP is two clicks (open card, then RSVP); ceiling is 4, or 5 if 4 will not work.
- Cancel removes the RSVP and restores the button without clearing Class or filters.
- Demo clock is `Thu 7:00 PM`.

## 5. Non-Goals (Explicit)

- A live feed from Blackboard, myBama, the Capstone Center, engineering, the math center, or department PDFs.
- A real myBama login, a real vision model, calendar sync, messaging, booking, or payments.
- A roll call, check-in, or headcount. RSVP is the assumption the Student showed up; that is in scope.
- Recording an Attended Session because the Student only opened it.
- A production service for campus.
- Displaying interview counts.

## 6. MVP Scope

### 6.1 In Scope

- FR-1 through FR-10.
- Seeded Official Sessions and Student-run Sessions in one search.
- The click paths in Success Metrics.

### 6.2 Out of Scope for MVP

- Everything in Non-Goals.
- A second signed-in Student, or a seeded Attended Session on first load.
- Original story text and effort sizes. Those stay in the brief addendum.

## 7. Success Metrics

**Primary**

- **SM-1:** A reviewer completes the graded paths with no extra explanation: open a Session and read class name, time, and location; read a Topic outline when set; publish a Student-run Session after confirm and see it in search; RSVP from a Session and see Attended on Search; open the AI schedule screen, upload an image, and see Sessions that fit the question. Validates FR-3, FR-4, FR-6, FR-8.

**Counter-metrics (do not optimize)**

- **SM-C1:** Do not treat a working vision model, a parsed schedule photo, or a live university feed as success. The schedule screen may read weekdays and clock times from the question only. Counterbalances SM-1.

## 8. Open Questions

None.

## 9. Assumptions Index

None. The fast-path inferences were confirmed on 2026-11-11. Reconciled to epics on 2026-11-18: Class combobox on `course`, optional Topic outline, confirm-before-publish, RSVP/Attended branch, search filters including Overview/Drop-in, and question-based schedule exclusion without reading the photo.
