---
title: '1.4 Filter by a time range, location, and type'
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

**Problem:** Search cannot narrow by From/To weekday-time range, location, or Official/Student-run.

**Approach:** Add From/To (day+time), Location, and Type under Class. Apply range only when both ends are set (overlap on Mon–Sun timeline; To before From → no matches; bad `when` excluded). Location substring of `where`; Type matches `kind`. Heading "Filtered" when filters active without Class text; combine with Class; clear all restores Recently made. Sync filters to URL; no Filter button.

</frozen-after-approval>

## Implementation Notes

- From/To day+time, Location, Type under Class; URL `from`/`to`/`where`/`kind`.
- Range applies only with both ends; overlap on Mon–Sun minutes; inverted range / bad `when` → exclude.
- `searchView` heading Filtered (no q) or q text; combines with Class. Tests: `node tests/story-1-4.test.cjs`.
