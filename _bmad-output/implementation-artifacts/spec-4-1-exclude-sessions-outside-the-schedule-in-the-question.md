---
title: '4.1 Exclude Sessions outside the schedule in the question'
type: 'feature'
created: '2026-11-18'
status: 'done'
route: 'oneshot'
review_loop_iteration: 0
baseline_commit: 'NO_VCS'
context:
  - '{project-root}/_bmad-output/implementation-artifacts/epic-4-context.md'
---

<frozen-after-approval reason="human-owned intent — do not modify unless human renegotiates">

## Intent

**Problem:** Schedule shows form chrome but never excludes Sessions from the question after a photo is chosen.

**Approach:** Keep results empty until a Schedule photo file is chosen (bytes unread). Then parse "What do you need" for before/after/day/from–to and list only fitting Sessions (including scheduleSample) plus "This match does not read the photo."; no weekday → that needs-a-day message.

</frozen-after-approval>

## Implementation Notes

- Reuse `parseWhen` / `parseEndpoint` / Mon–Sun minute timeline; filter via `allSessions`.
- Wire `schedule.html` data hooks + `bindSchedule` / `scheduleView` / `parseScheduleQuestion` / `sessionFitsSchedule`.
- Tests: `tests/story-4-schedule.test.cjs` for AC sample questions.
- Grammar matches epic samples (`Thu 6:00 PM` style abbreviations); full weekday names not required.
- Skipped git commit: repo has no commits yet / user prefers commit on request.

## Review Triage Log

- `6PM` without `:00` / full `Thursday` — false: AC uses `Thu 6:00 PM` abbreviations.
- needs-day also shows photo note — false: Story AC requires both.
- inverted from/to untested — medium, patched with test.
- scheduleSample / note coverage thin — low, patched assertions.
- silent zero-match UI / aria-live / placeholder / clear-file — low, rejected (not in AC; rare or cosmetic).
- no DOM FileList E2E — defer: Node tests cover `scheduleView`; FileList gate is trivial `files.length`.
- stale deferred-work “Schedule exclusion not wired” — defer: append-only file; left unchanged.
- spec still in-progress — patched to done.
