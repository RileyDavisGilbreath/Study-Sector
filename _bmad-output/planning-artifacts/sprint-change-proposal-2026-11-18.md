---
title: Sprint Change Proposal — reconcile PRD and architecture to epics
status: applied
created: 2026-11-18
trigger: bmad-sprint-planning readiness CONCERNS
---

# Sprint Change Proposal — 2026-11-18

## 1. Issue Summary

Sprint-planning readiness found PRD and architecture spine disagreeing with final `epics.md` on search matching, publish required fields, schedule behavior, RSVP/Attended, and `when` parsing. Epics were treated as SoT. Discovered during implementation-readiness gate before `sprint-status.yaml` generation.

## 2. Impact Analysis

| Artifact | Impact |
| --- | --- |
| Epics / stories | None — SoT unchanged |
| UX DESIGN / EXPERIENCE | None — already matched epics |
| PRD | Updated FR-2, FR-4, FR-6, FR-7; added FR-8, FR-9, FR-10; glossary + journeys + MVP |
| Architecture spine | Updated AD-2, AD-3, AD-4, AD-5, AD-6, AD-7, AD-8, AD-9; conventions |
| Code | None yet — pre-implementation |

## 3. Recommended Approach

**Direct Adjustment** — rewrite conflicting PRD sections and architecture ADs to match epics. No rollback. No MVP cut.

Effort: low (docs only). Risk: low. Timeline: same day.

## 4. Changes Applied

### PRD

- Topic outline optional; Name/start/location required; confirm popup
- Class combobox on `course` (not Topic outline)
- RSVP / Attended Recommendation in scope (FR-8)
- Search filters FR-9; Overview/Drop-in FR-10
- Schedule excludes by question text; photo unread (FR-6)
- MVP = FR-1 through FR-10

### Architecture spine

- AD-2: two sessionStorage keys; require `course`/`when`/`where`; `topicOutline` may be `""`
- AD-4: Recommendation + Class + filter URL params
- AD-5: question-based exclusion
- AD-7: display strings stored; parse for filters/schedule/RSVP clock
- AD-8: `format` column on fixture
- AD-9: filter params on Session links; RSVP writes `study-sector.rsvps`

## 5. Implementation Handoff

**Scope:** Minor (docs already applied).

**Next:** Re-run `bmad-sprint-planning` → expect PASS → generate `sprint-status.yaml` → `bmad-build` on story 1.1.

**Success:** Developer can implement from epics without inventing decisions; PRD and spine no longer contradict.
