---
title: "Reconciliation extract: product brief → PRD"
status: draft
created: 2026-11-11
updated: 2026-11-11
inputs:
  - "_bmad-output/planning-artifacts/briefs/brief-Study Sector-2026-11-11/brief.md"
  - "_bmad-output/planning-artifacts/briefs/brief-Study Sector-2026-11-11/addendum.md"
  - "_bmad-output/planning-artifacts/prds/prd-Study Sector-2026-11-11/prd.md"
  - "_bmad-output/planning-artifacts/prds/prd-Study Sector-2026-11-11/addendum.md"
---

# Reconciliation extract: product brief → PRD

Brief is `final`. PRD is `draft`. The PRD says it "builds on the final product brief and does not retell the interviews." This extract is the gap list. The PRD was not edited.

## Decisions the PRD captured

- **Mockup, not a campus service.** Brief: "Study Sector stops at the mockup. It is not planned as a live campus service." "The demo has to make the four sprint stories clickable." PRD Vision repeats "stops at the mockup" and "four stories clickable." Non-goals include "A production service for campus."
- **Opens on search, already signed in.** Brief: "It opens on search." "The student is already signed in with their Crimson email." PRD FR-1: the reviewer "sees a Crimson email on the opening screen" and "never has to sign in." No login screen. "meant to live on myBama" is kept in Vision.
- **Recommendation rule is stated.** Brief: recommends "sessions this student has attended. If they have not attended any, it recommends recently made sessions." PRD Glossary keeps that rule word for word in behavior: "Attended Sessions when the Student has any. Otherwise Recently made Sessions."
- **A session shows when, where, and the topics.** Brief success bar: "Open a session and read its time and location." "Read a topic outline." PRD FR-3: "start time, location, and Topic outline" on both Official and Student-run Sessions.
- **Publish on one form; outline required; maker email stored; then it is in search.** Brief: "Tutors and student hosts use the same form. The topic outline is required. The session records the maker's Crimson email." "see it in search." PRD FR-4: form "will not submit without a Topic outline," stores "the signed-in Crimson email as Session maker," and the Session "is visible in search." Glossary: same form for "a classmate host and a student acting as a tutor." Non-users: "A TA does not get a different publish flow."
- **Official sessions are seeded cards in that same search.** Brief: "Official TA sessions are seeded sample cards." PRD FR-5: Official and Student-run Sessions open "from the same search," with the same time, location, and Topic outline. Glossary adds "TA or department Session" and "Not published through the form."
- **AI schedule is its own screen and does not have to work.** Brief: "That AI schedule step is a demonstration. It does not have to work." "This flow is its own screen." "Nothing reads the image, and nothing has to choose the session." PRD FR-6 and the PRD addendum: separate screen, question, upload, "The image is not read," no vision model. SM-C1: do not treat "a working model" or "a parsed schedule photo" as success.
- **The four clicks are the bar, and the mockup does not show interview counts.** Brief success criteria map onto SM-1. "The mockup does not display interview counts" is a PRD non-goal.
- **Same out-of-scope list.** Live feeds "from Blackboard, myBama, the Capstone Center, engineering, the math center, or department PDFs." No "real myBama login, a real vision model, calendar sync, messaging, booking, payments, or attendance."
- **Story text and sizes stay out of the PRD body, on purpose.** Brief: "Story text, the must-have marks, and the effort sizes (XL, M, L, XL) stay in the addendum." PRD §6.2 and the PRD addendum point back at the brief addendum for "Original story wording and the effort sizes (XL, M, L, XL)." Every brief story was "Must have"; the PRD puts FR-1–FR-7 in MVP without re-ranking them.

## Decisions the PRD dropped or softened

- **The attended-session branch is a rule, not a screen.** The brief states both cases as what the opening screen does. PRD FR-2 out of scope: "A second Student, or any control, that shows the Attended Session branch. … This sprint does not show that branch." The graded path is one invented student, "Jordan, who has attended no Sessions," and "The reviewer … does not switch profiles." The brief never names a student and never says the attended case is off-camera.
- **"AI sorts" became a pinned card, plus a constraint the brief does not have.** Brief addendum: "AI sorts sessions against a tight schedule." Brief solution: the screen shows "a session that fits," and "nothing has to choose the session." PRD keeps the non-choice, then hardens it: "Changing the question or the image does not change which Session is shown," and that Session "is not one of the Recently made Sessions on the opening Recommendation." SM-1 adds the same exclusion to the success bar. The brief's four clicks only require "a session that fits." They do not require it to be absent from the opening list, and they do not require the inputs to be visibly inert.
- **The tutor story is no longer a tutor action.** Addendum role is "Tutor," want is "Outline topics in the session." The brief also says tutors and student hosts "use the same form," while official TA sessions are seeded cards. The PRD keeps the form and the seed, but the outline is only a required field on student publish (FR-4). Official Sessions are "Not published through the form." "Faculty and staff" are non-users. A tutor who is not the signed-in student cannot outline an official session. The story's why — "leave just as confused" — is not in the PRD.
- **The host's reason was rewritten as the seeker's benefit.** Brief: the poster wants the session "where classmates will see it, and walk in with people who already know the topic." Addendum: "learn the concept better by teaching it." PRD JTBD: "so classmates can find it and arrive knowing the topic." Classmates finding it survived. Learning by teaching, and walking in to people who already know the topic, did not. The brief also flags that "The interviews only covered students who were looking. The sprint stories added the host." The PRD treats publish as a core job and does not keep that caveat.
- **The cost of missing the session is gone.** Brief problem: "The cost is missed help: they never learn the time, the room, or the topic, so they do not go, or they arrive without knowing what the session is for." PRD Vision is only "cannot find a study Session." "do not go" is not a requirement or a metric.
- **Positioning was dropped, not converted into non-goals.** Brief: "There is no technical moat." "The mockup does not replace the offices that publish those pages." "myBama returns nothing for 'study sessions.'" The change from today is "when, where, and the topic, instead of Blackboard, the syllabus, and a group chat." The PRD's non-goals say not to ingest those systems. They do not say the mockup is a sample list, that it does not replace those offices, or that those pages "do not offer" the schedule match. "Other campuses have student-built session directories" is absent.
- **"Search uses the Crimson email" was narrowed to identity, then a keyword filter was added.** Brief search is the signed-in recommendation. It does not describe typing. PRD FR-7: "A typed query narrows Sessions by words in the Topic outline." That filter is not one of the four stories. Empty query restoring the Recommendation is compatible with the brief; the query itself is new scope.

## Qualitative ideas the FR structure dropped

- **Scavenger hunt.** "Blackboard, in the syllabus, in something said once in class, or nowhere" and "people ask peers." FRs check that time, location, and outline "are all visible." They do not carry the feeling that the details currently live in scraps.
- **Arrival, not fields.** "what they will work on before they walk in," "People cannot attend without when and where," "leave just as confused." FR-3 and FR-4 are presence checks. The walk-in scene is one glossary line: "A Student reads it before they go."
- **Teaching as the point of hosting.** "learn the concept better by teaching it" has no FR, journey, or metric. UJ-2 is submit, store the email, see it in search.
- **A modest sample.** "no technical moat," "seeded sample cards," "does not replace the offices." The PRD voice is testable consequences. The "sample, not a replacement" tone is gone.
- **Show the intent, don't fake the math.** "The screen shows what that feature is supposed to do" and "The feature does not have to calculate that fit." FR-6's consequences are that the question and the image do nothing and that the card is excluded from the opening Recommendation. The tight-week ask survives only as JTBD wording: "fits a tight week." The demo feel — a picture of a feature, not a pinned negative test — is what the FR list lost.
