---
title: '3.1 Publish a Student-run Session'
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

**Problem:** Publish form does not validate, confirm, or write Student-run Sessions.

**Approach:** Require Name/Start time/Location (trim); Topic optional (`""`). Publish session opens Look right? confirm; Cancel closes without write; Confirm appends to `study-sector.appended` (newest first, unique id, kind Student-run, maker from seed email, no format) and navigates to `index.html` with cleared filters.

</frozen-after-approval>

## Implementation Notes

- Publish validates required fields, Look right? dialog, Confirm → `study-sector.appended` + redirect `index.html`.
- Tests: `tests/story-3-publish.test.cjs`.
