---
title: '2.1 RSVP from the Session screen'
type: 'feature'
created: '2026-11-18'
status: 'done'
route: 'oneshot'
review_loop_iteration: 0
baseline_commit: 'NO_VCS'
context:
  - '{project-root}/_bmad-output/implementation-artifacts/epic-1-context.md'
---

<frozen-after-approval reason="human-owned intent — do not modify unless human renegotiates">

## Intent

**Problem:** Students cannot RSVP from the Session screen, so Attended / You're going never appear.

**Approach:** Add RSVP / Cancel RSVP on Session (crimson primary). Store ids in `study-sector.rsvps` (newest first, no dupes). Over vs not-over vs `STUDY_SECTOR.now` (`Thu 7:00 PM`) chooses Attended vs You're going. Unknown id shows no RSVP controls. No navigation on activate; filters/`q` unchanged.

</frozen-after-approval>

## Implementation Notes

- Session RSVP panel: add/cancel writes `study-sector.rsvps` (newest first). Over vs `now` → Attended / You're going.
- Tests in `tests/story-2-rsvp.test.cjs`.
