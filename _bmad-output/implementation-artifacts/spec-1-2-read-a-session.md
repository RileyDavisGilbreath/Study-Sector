---
title: '1.2 Read a Session'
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

**Problem:** Opening a Session card lands on an empty `session.html` — the Student cannot read class, time, location, Topic outline, or Session maker.

**Approach:** Resolve `id` from the URL against fixture + appended Sessions, render facts on the Session page (maker only for Student-run), keep Back → Search with current query/filter params, never write storage or RSVP. Unknown `id` paints email only and no Session body.

</frozen-after-approval>

## Implementation Notes

- `app.js`: `findSessionById`, `sessionDetailHtml`, `renderSession`; Back/`sessionHref` preserve `q|from|to|where|kind|format`.
- Maker line only for Student-run with non-empty `makerEmail`. No storage writes. Unknown id → empty `[data-session]`.
- Tests: `node tests/story-1-2.test.cjs` (+ 1.1 still green). Inline review (no subagents): no patch required; Overview/Drop-in on Session deferred to 1.5.
