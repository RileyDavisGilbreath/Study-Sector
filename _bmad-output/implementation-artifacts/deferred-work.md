- source_spec: `_bmad-output/implementation-artifacts/spec-1-2-read-a-session.md`
  summary: Overview/Drop-in not shown on Session page yet
  evidence: Story 1.2 AC does not require format labels; story 1.5 owns Format filter + display

- source_spec: `_bmad-output/implementation-artifacts/spec-1-1-see-recently-made-sessions.md`
  summary: Publish confirm/write and Schedule exclusion not wired
  evidence: Form chrome added for navigation completeness; Epic 3 / Epic 4 own behavior

- source_spec: `_bmad-output/implementation-artifacts/spec-4-1-exclude-sessions-outside-the-schedule-in-the-question.md`
  summary: No DOM FileList E2E for Schedule bind/render gate
  evidence: scheduleView covers exclusion; FileList presence check is trivial and hard to fake cleanly in Node without jsdom

- source_spec: `_bmad-output/implementation-artifacts/spec-4-1-exclude-sessions-outside-the-schedule-in-the-question.md`
  summary: Stale deferred entry still claims Schedule exclusion not wired
  evidence: 4.1 implemented; append-only deferred-work left the old 1.1 note untouched
