---
title: '1.5 Filter department sessions by Overview or Drop-in'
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

**Problem:** Official Sessions are Overview or Drop-in, but Search cannot filter by Format and cards/Session do not show that word.

**Approach:** Add Format (Any/Overview/Drop-in) with the other filters (`format` URL). Filter excludes Student-run when Format is set. Show Overview/Drop-in on Official cards and Session page; never on Student-run. Clear Format with other controls restores Recently made.

</frozen-after-approval>

## Implementation Notes

- Format select + `format` URL; filter already via `sessionMatchesFilters`.
- Overview/Drop-in on Official cards + Session detail. Tests: `node tests/story-1-5.test.cjs`. Epic 1 stories complete.
