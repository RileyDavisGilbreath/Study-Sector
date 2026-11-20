# PRD Quality Review — Study Sector

## Overall verdict

Study Sector can drive a two-page MIS430 mockup and the UX and story work after it. The choices a builder would otherwise reopen are written as decisions: the site opens already signed in, the graded path is one student with no Attended Sessions, the schedule screen is a fixed demonstration, and the work stops before live university data or a model. Substance, scope, and shape hold at hobby stakes. The useful risk is done-ness: the publish form states a rejection test only for a missing Topic outline, and an Official Session is "presented as a TA or department Session" without a consequence a reviewer can check on screen.

## Decision-readiness — strong

§1 states the product boundary as a decision: "The mockup has to make four stories clickable. It does not collect live university data, and it does not run a model. Study Sector stops at the mockup." §2.3 names the graded path: "one sample Student, Jordan, who has attended no Sessions." §4.1 FR-2 records the trade-off next to the requirement, including what was kept: "The rule still holds: Attended Sessions would be the Recommendation if any existed. This sprint does not show that branch." §4.3 and FR-6 close the schedule feature the same way: "Changing the question or the image does not change which Session is shown."

§5 and §6.2 list the give-ups (named live feeds, real login, real vision model, a second signed-in Student). §8 is "None." That matches the document: those tensions are closed in the out-of-scope lines, and §9 says the fast-path inferences "were confirmed on 2026-11-11." SM-C1 already answers a push to make the model real: "Do not treat a working model, a parsed schedule photo, or a live university feed as success."

### Findings

No findings.

## Substance over theater — strong

§1 is specific to this mockup: a University of Alabama student, Official Sessions and Student-run Sessions in one search, already signed in with a Crimson email "because the product is meant to live on myBama." §2 has one protagonist, Jordan, inside the journeys. The non-users do work: "Faculty and staff as a separate role. A TA does not get a different publish flow." Session maker is a decision in the glossary ("Same form either way") and that decision shows up again in FR-4.

§4.3 earns the schedule feature by stating the limit: "It does not work." There is no differentiation essay, no persona gallery, and no scalability or security boilerplate. For a static class mockup, skipping an NFR section is the right call.

### Findings

No findings.

## Strategic coherence — strong

The bet is one search for a session a student can attend, a publish path so classmates arrive knowing the topic, and a schedule screen that has to look like it answered. §2.1's four jobs land in §4.1, §4.2, and §4.3. §6.1 keeps FR-1 through FR-7 because they are the graded demo. That is an experience-mockup scope, and the in/out lists match it.

SM-1 checks the demo itself ("four clicks with no extra explanation"). SM-C1 guards the bet: "Those would miss the point of the mockup." The Attended Session rule stays defined in the glossary and FR-2, while §6.2 keeps a seeded Attended Session branch out of the graded demo. The cut follows the thesis. FR-5 carries the "one search" claim with its own consequences, so SM-1's "Validates FR-3, FR-4, FR-6" can stay the reviewer script.

### Findings

No findings.

## Done-ness clarity — adequate

Most FRs already have consequences a story can paste. FR-1: "A reviewer sees a Crimson email on the opening screen" and "The reviewer never has to sign in." FR-3 requires start time, location, and Topic outline on both session types. FR-6 pins the demonstration: the screen is separate, the shown Session "is not one of the Recently made Sessions on the opening Recommendation," and changing the question or the image does not change which Session is shown. "Fits" is held down by that exclusion. SM-1 is one reviewer script for the graded path, including "with no extra explanation."

Two requirements are softer than the sentences above them. The publish form's fields and the Official Session's on-screen identity can be built two ways and still match the written consequences.

### Findings

- **medium** Time and location have no rejection test (§3, §4.2 FR-4) — A Session is "One study meeting with a start time, a location, and a Topic outline," and FR-4 publishes "with a start time, a location, and a Topic outline." The only rejection consequence is "The form will not submit without a Topic outline." *Fix:* Add consequences that a missing start time or a missing location also blocks submit, or state that those two fields may be empty.
- **medium** Official Session is not visually testable (§3, §4.2 FR-5) — The glossary defines it as "A Session presented as a TA or department Session." FR-5's consequences are "A reviewer can open an Official Session and a Student-run Session from the same search" and "The reviewer cannot tell the difference by missing time, location, or Topic outline." Nothing says what "presented as" looks like, so the check depends on seed knowledge the screen may not show. *Fix:* Add a consequence for the visible distinction (a type label, or Topic outline or location copy that names the TA or department), or delete "presented as" and state that session type is seed metadata while the screen shows the same three facts.
- **low** Recently made has no size (§3, §4.1 FR-2, §4.2 FR-4) — Recently made Session means "A Session created more recently than the others in the seed." FR-2 says "The previews are Recently made Sessions." FR-6 needs at least one Session outside that set. The count is still open. A Session just published is newer than the seed, but FR-4 only says it is "visible in search," so an empty query can keep the original previews. *Fix:* Set the preview count and state that a successful publish joins the Recommendation shown when the query is empty.
- **low** Query unit is two tests (§4.1 FR-7) — The description says "A typed query narrows Sessions by words in the Topic outline." The consequence says the list becomes "Sessions whose Topic outline contains that text." *Fix:* Pick one rule and write it in both places: case-insensitive substring of the Topic outline.

## Scope honesty — strong

§5 names the omissions that would otherwise get built: "A live feed from Blackboard, myBama, the Capstone Center, engineering, the math center, or department PDFs," plus "A real myBama login, a real vision model, calendar sync, messaging, booking, payments, or attendance tracking," and "Recording an Attended Session because the Student opened it." §6.2 repeats the graded-demo cuts: "A second signed-in Student, or a seeded Attended Session branch." FR-2's out-of-scope block records that branch beside the requirement.

Open-item count is zero: §8 "None," no `[ASSUMPTION]` tags, no `[NOTE FOR PM]`. After confirmed inferences, that density fits a hobby mockup that is ready to build. The de-scopes are on the page.

### Findings

No findings.

## Downstream usability — strong

§0 says this PRD feeds UX, architecture, and epics. §3 defines the nouns those workflows have to share (Session, Recommendation, Attended Session, Recently made Session, AI schedule screen), and the same terms show up in §2.3, §4, and §7. UJ-1, UJ-2, and UJ-3 each name Jordan. The §2.3 intro carries the fact that matters: he "has attended no Sessions," so the opening Recommendation is Recently made Sessions. FR, UJ, and SM ids are unique, and each "Realizes UJ-N" line points at a real journey. FR text restates the behavior, so a story can be cut from the FR alone. The addendum keeps mechanism out of the PRD: "The mockup uses static seed content. It does not need a database, a myBama session, or a model."

### Findings

- **low** Publish state is missing from the fake-it notes (addendum, Shown, not wired) — The addendum says "Official Sessions, Student-run Sessions, and Recently made order are seed content" under "static seed content." FR-4 still requires that after publish "that Session is visible in search." The notes never say the new Session is appended in the page. *Fix:* State that publish appends the Session in the page so search can show it, that the initial Student-run Sessions stay seed, and whether a reload keeps the new one.

## Shape fit — strong

Hobby length, and it still has to feed UX. The product is a clickable student site, so named journeys are load-bearing. §2.3 has three, one per graded path, with the sample student named. §2.2 is a single role. The document stays a short capability spec whose journeys are the demo script. NFR, innovation, and differentiation sections are absent, which matches a static mockup. §8 and §9 are two-line closeouts, which fits a fast-path draft whose inferences were confirmed.

### Findings

No findings.

## Mechanical notes

- Glossary drift: Topic outline, Crimson email, Session maker, and Recommendation stay consistent in case and sense. The drift that matters is Official Session's "presented as," which never becomes a field or a label in FR-5 (see Done-ness). §1's "four stories" are the four clauses inside SM-1; §6.1 calls them "four click paths." UJ-1 covers the first two clauses (time and location, then Topic outline).
- ID continuity: UJ-1–UJ-3, FR-1–FR-7, and SM-1 / SM-C1 are unique and gap-free. Cross-references in the "Realizes UJ-N" lines and in SM-1's "Validates FR-3, FR-4, FR-6" all resolve. Document order inside §4 is FR-1, FR-2, FR-3, FR-7, FR-4, FR-5, FR-6 because the features are grouped. Leave the numbers.
- Assumptions Index roundtrip: no inline `[ASSUMPTION]` tags, which matches §9's "None." The two sentences after "None." restate a confirmed decision ("The AI schedule screen shows a seeded Session that is not in the opening Recommendation") and are not index entries.
- UJ protagonists: Jordan is named on UJ-1, UJ-2, and UJ-3, with the empty-attendance context in the §2.3 intro.
- Required sections for a hobby, chain-top UX mockup: vision, user and journeys, glossary, grouped FRs with consequences, non-goals, MVP scope, success metric, and counter-metric. All present. An NFR section is the wrong extra section for this stakes.
