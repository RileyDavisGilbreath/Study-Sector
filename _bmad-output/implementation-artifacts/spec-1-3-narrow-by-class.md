---
title: '1.3 Narrow by class'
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

**Problem:** Search has no Class combobox — Students cannot narrow Sessions by class name, and topic-outline text must not match.

**Approach:** Add a labeled Class combobox listing every class (fixture then append, including schedule sample). Typing or choosing sets `q`, narrows options and cards by case-insensitive `course` substring, uses typed text as heading, shows "No sessions match that." on zero class matches, and restores Recently made when `q` is cleared. Preserve `q` on Session links and Back.

</frozen-after-approval>

## Implementation Notes

- Class combobox on Search (`list`/datalist); `q` via `history.replaceState` on input/change.
- `searchView` / `matchingClassNames` match `course` only; sample included when class matches; empty → "No sessions match that."
- Tests: `node tests/story-1-3.test.cjs` (1.1/1.2 still green). Inline review: no patches.
