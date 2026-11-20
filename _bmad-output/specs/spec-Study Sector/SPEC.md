---
id: SPEC-Study Sector
companions:
  - glossary.md
  - ../../planning-artifacts/architecture/architecture-Study Sector-2026-11-11/ARCHITECTURE-SPINE.md
  - ../../planning-artifacts/ux-designs/ux-Study Sector-2026-11-11/EXPERIENCE.md
  - ../../planning-artifacts/ux-designs/ux-Study Sector-2026-11-11/DESIGN.md
sources:
  - ../../planning-artifacts/prds/prd-Study Sector-2026-11-11/prd.md
  - ../../planning-artifacts/prds/prd-Study Sector-2026-11-11/addendum.md
---

> **Canonical contract.** This SPEC and the files in `companions:` are the complete, preservation-validated contract for what to build, test, and validate. Source documents listed in frontmatter are for traceability — consult them only if you need narrative rationale or prose color this contract intentionally omits.

# Study Sector

## Why

A University of Alabama Student cannot find a study Session, because the time, the place, and the Topic outline are scattered or never written down. Study Sector is the MIS430 mockup of one search that holds Official Sessions and Student-run Sessions. Publishing exists so classmates arrive knowing the topic, and so the Session maker learns it by teaching it. The work stops at the mockup.

## Capabilities

- **CAP-1**
  - **intent:** A Student can open the mockup already signed in with a Crimson email.
  - **success:** The opening screen shows `jlee@crimson.ua.edu` and never asks for a sign-in.
- **CAP-2**
  - **intent:** A Student with no Attended Sessions can see Recently made Sessions as the opening Recommendation.
  - **success:** An empty search shows CH 101 Official and MATH 125 Student-run under Recently made, and does not show PY 211.
- **CAP-3**
  - **intent:** A Student can open a Session and read its start time, location, and Topic outline.
  - **success:** Opening CH 101 shows Tue 5:00–8:00 PM, Lloyd 335, and "Stoichiometry and limiting reactant for exam 2."
- **CAP-4**
  - **intent:** A Student can narrow Sessions by words in the Topic outline, and clear the query to restore the Recommendation.
  - **success:** The text "poetry" shows no match. Clearing the field restores Recently made. The Crimson email does not change. Back from a Session keeps the query.
- **CAP-5**
  - **intent:** A Student can publish a Student-run Session with a start time, a location, and a Topic outline.
  - **success:** An empty required field does not publish. A completed submit shows that Session first in search, labeled Student-run, with Session maker `jlee@crimson.ua.edu`.
- **CAP-6**
  - **intent:** A Student can find Official Sessions and Student-run Sessions in the same search and tell them apart by the words Official and Student-run.
  - **success:** The reviewer can open one of each from that search. Each has a start time, a location, and a Topic outline.
- **CAP-7**
  - **intent:** A Student can open the AI schedule screen, enter a question, choose a schedule image, and see a Session that fits.
  - **success:** The result area is empty until a file is chosen. Then PY 211 appears, with the sentence that the match is a sample and does not read the photo. Changing the question or the file does not swap the Session.

## Constraints

- This is an interactive MIS430 mockup, not a campus service. No database, no myBama session, no model. The build obeys `ARCHITECTURE-SPINE.md` AD-1 through AD-9.
- One role. Search and publish both use the signed-in Crimson email. A TA does not get a separate form. Anyone without a Crimson email is out.
- The graded Student has no Attended Sessions. Opening a Session does not record attendance. The attended-branch screen is out of the demo.

## Non-goals

- A live feed from Blackboard, myBama, the Capstone Center, engineering, the math center, or department PDFs.
- A real myBama login, a real vision model, calendar sync, messaging, booking, payments, or attendance tracking.
- A production service for campus, or a display of interview counts.
- A second signed-in Student, or a seeded Attended Session branch, in the graded demo.
- Original story sentences and effort sizes. Those stay in the brief addendum and are not requirements.

## Success signal

- A reviewer completes four clicks with no extra explanation: open a Session and read the time and the location; read a Topic outline; publish a Student-run Session and see it in search; open the AI schedule screen, choose an image, and see a Session that is not on the opening Recommendation.
- A working model, a parsed schedule photo, or a live university feed is not success.
