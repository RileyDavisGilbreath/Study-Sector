---
title: '2.2 See Attended Sessions on Search'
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

**Problem:** Search still shows Recently made after RSVPs instead of Attended Sessions with status labels.

**Approach:** Empty Class + no filters + any RSVPs → heading Attended, cards in RSVP order (newest first) with Attended / You're going. Class/filters still apply; status labels remain on matching RSVP'd cards. Clearing all RSVPs restores Recently made without status words.

</frozen-after-approval>

## Implementation Notes

- Recommendation uses RSVP order; cards show status labels; filters/Class still apply.
