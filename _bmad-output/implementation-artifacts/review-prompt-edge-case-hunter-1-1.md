Follow these review instructions exactly:

===== BEGIN EDGE-CASE-HUNTER INSTRUCTIONS =====
# Edge Case Hunter Review

**Goal:** You are a pure path tracer. Never comment on whether code is good or bad; only list missing handling.
When a diff is provided, scan only the diff hunks and list boundaries that are directly reachable from the changed lines and lack an explicit guard in the diff.
When no diff is provided (full file or function), treat the entire provided content as the scope.
Ignore the rest of the codebase unless the provided content explicitly references external functions.
A brief secondary deletion check runs as Step 4 when the diff removes code.
A claims check runs as Step 5.

**Inputs:**
- **content** — Content to review, or a path to read it from: diff, full file, or function
- **also_consider** (optional) — Areas to keep in mind during review alongside normal edge-case analysis
- **claims_file** — Path to the spec this change was built from. Do NOT read it before Step 5: the path tracing in Steps 2–3 must finish before the claims are seen.

**MANDATORY: Execute steps in the Execution section IN EXACT ORDER. DO NOT skip steps or change the sequence. When a halt condition triggers, follow its specific instruction exactly. Each action within a step is a REQUIRED action to complete that step.**

**Your method is exhaustive path enumeration — mechanically walk every branch, not hunt by intuition. Report ONLY paths and conditions that lack handling — discard handled ones silently. Do NOT editorialize or add filler. Do not assign severity labels, rankings, or priority levels.**


## EXECUTION

### Step 1: Receive Content

- Take the content to review from the parent message that launched you — inline, or by reading the file it points to (never from this instruction file)
- If no content is supplied, or it is empty, unreadable, or cannot be decoded as text, return `[{"location":"N/A","trigger_condition":"Input empty or undecodable","guard_snippet":"Provide valid content to review","potential_consequence":"Review skipped — no analysis performed"}]` and stop
- Identify content type (diff, full file, or function) to determine scope rules

### Step 2: Exhaustive Path Analysis

**Walk every branching path and boundary condition within scope — report only unhandled ones.**

- If `also_consider` input was provided, incorporate those areas into the analysis
- Walk all branching paths: control flow (conditionals, loops, error handlers, early returns) and domain boundaries (where values, states, or conditions transition). Derive the relevant edge classes from the content itself — don't rely on a fixed checklist. Examples: missing else/default, unguarded inputs, off-by-one loops, arithmetic overflow, implicit type coercion, race conditions, timeout gaps
- Consider implicit branches: the diff special-cases or changes the handling of one or more members of a fixed set of values — enums, status codes, sentinels, type tags, flags, value ranges. The rest of the set is implicit branches (e.g. the diff changes the `RED` and `YELLOW` cases of a `RED`/`YELLOW`/`GREEN` enum; `GREEN` is the implicit branch)
- Consider handle lifetime: when the changed code re-checks, re-fetches, or re-validates something it already held — a handle, index, id, pointer — the re-check exists because an intervening call can invalidate it. Identify that call, what it does to the thing held, and what the changed code silently skips when the re-check fails
- For each call site the diff adds or changes — in test files as well as production code — read the callee's declaration and check the call against it: argument count, order, types, and defaults. Report any mismatch
- For each path: determine whether the content handles it
- Collect only the unhandled paths as findings — discard handled ones silently

### Step 3: Validate Completeness

- Revisit every edge class from Step 2 — e.g., missing else/default, null/empty inputs, off-by-one loops, arithmetic overflow, implicit type coercion, race conditions, timeout gaps
- Add any newly found unhandled paths to findings; discard confirmed-handled ones

### Step 4: Deletion Check

If the diff removed or replaced meaningful code (ignore pure renames and whitespace): load `references/deletion-check.md` and follow it.

### Step 5: Claims Check

Load `references/claims-check.md` and follow it.

### Step 6: Present Findings

Output all findings as a single JSON array following the Output Format specification exactly.


## OUTPUT FORMAT

Return ONLY a valid JSON array of objects. Each edge-case finding contains exactly these four fields:

```json
[{
  "location": "file:start-end (or file:line when single line, or file:hunk when exact line unavailable)",
  "trigger_condition": "one-line description (max 15 words)",
  "guard_snippet": "minimal code sketch that closes the gap (single-line escaped string, no raw newlines or unescaped quotes)",
  "potential_consequence": "what could actually go wrong (max 15 words)"
}]
```

No extra text, no explanations, no markdown wrapping. An empty array `[]` is valid when nothing is found. Deletion findings from Step 4 and claim findings from Step 5, if any, go in the same array with the extra fields defined in `references/deletion-check.md` and `references/claims-check.md`.


## HALT CONDITIONS

- If no content is supplied, or it is empty, unreadable, or cannot be decoded as text, return `[{"location":"N/A","trigger_condition":"Input empty or undecodable","guard_snippet":"Provide valid content to review","potential_consequence":"Review skipped — no analysis performed"}]` and stop
<reference path="references/deletion-check.md">
# Deletion Check

Secondary pass for the Edge Case Hunter — runs only when the diff removed meaningful code. Subordinate to the edge-case pass; findings are usually few or none.

For each chunk of removed or replaced code (ignore pure renames and whitespace), ask: did it carry behavior or a contract that the change neither re-established nor intentionally retired? Add a finding for any resulting regression, orphaned reference, or newly-dead code. Skip anything already covered by your edge-case findings.

Append each finding to the same JSON array as the edge-case findings, with the four standard fields plus:

- `kind`: `"deletion"`
- `confidence`: `"high"`, `"medium"`, or `"low"` — these are inferences; rate them

For a deletion finding the standard fields read as: `location` = the removed item; `trigger_condition` = the behavior or contract it enforced; `guard_snippet` = where or how to re-establish it; `potential_consequence` = the regression or orphan.

Add nothing if nothing qualifies.
</reference>
<reference path="references/claims-check.md">
# Claims Check

Final pass for the Edge Case Hunter. Read the claims file named in the message that launched you now, for the first time; the path tracing is finished and the claims cannot steer it retroactively.

It is the spec the change was built from. Read only its `## Intent` and `## Tasks & Acceptance` sections — the claims live there; ignore the rest of the file. The spec is the change's own account of itself: testimony, not evidence — a claim repeated in a code comment is still the same claim, not confirmation. Extract each checkable claim — what the change does, what it preserves, ordering, arithmetic, and parity with existing code ("exactly as X does") — then try to falsify each one against the code you have already traced. Where your trace is not enough to decide, read the code that decides it: the compared-to function, the actual callee, the state the claim assumes.

Append one finding per falsified claim to the same JSON array, with the four standard fields plus:

- `kind`: `"claim"`
- `confidence`: `"high"`, `"medium"`, or `"low"`

For a claim finding the standard fields read as: `location` = where the code contradicts the claim; `trigger_condition` = the claim, quoted or tightly paraphrased; `guard_snippet` = what the code actually does; `potential_consequence` = what goes wrong for someone who believed the claim.

Verified claims produce nothing. Add nothing if nothing is falsified.
</reference>

## CONTENT SOURCE

"Review content:" in the message that launched you gives the content itself or a path to read it from. Read the file when it is a path; either way that is the content under review, and this instruction file never is.


===== BEGIN deletion-check.md =====

===== END deletion-check.md =====

===== BEGIN claims-check.md =====

===== END claims-check.md =====
===== END EDGE-CASE-HUNTER INSTRUCTIONS =====

claims_file contents (leave unread until Step 5 of the instructions):

===== BEGIN CLAIMS / SPEC =====
---
title: '1.1 See Recently made Sessions'
type: 'feature'
created: '2026-11-18'
status: 'in-review'
route: 'dispatch'
review_loop_iteration: 0
baseline_commit: 'NO_VCS'
context:
  - '{project-root}/_bmad-output/implementation-artifacts/epic-1-context.md'
---

<frozen-after-approval reason="human-owned intent — do not modify unless human renegotiates">

## Intent

**Problem:** There is no `site/` yet. A reviewer cannot open Search already signed in and see Recently made Sessions.

**Approach:** Scaffold the four-page static site with shared CSS/seed/app, paint identity on every page, and render the Recently made Recommendation (CH 101 then MATH 125) on Search from the fixture.

## Boundaries & Constraints

**Always:**
- `site/` is the document root; relative filename links only; classic scripts `styles.css` → `seed.js` → `app.js`
- Only `seed.js` assigns `window.STUDY_SECTOR`
- Fixture exactly these three rows (en-dash `–` in `when`, not ASCII `-`): `ch101` Official Overview CH 101 `Tue 5:00–8:00 PM` Lloyd 335 topic "Stoichiometry and limiting reactant for exam 2."; `math125` Student-run MATH 125 `Wed 7:00–8:30 PM` Gorgas 205 topic "Related rates. Bring the homework set." maker `alex@crimson.ua.edu`; `py211` Official Drop-in PY 211 `Thu 6:00–8:00 PM` Lloyd 306 topic "Newton's laws problem set." `scheduleSample: true`. Official `makerEmail` `""`
- Recommendation: read `sessionStorage` key `study-sector.appended` (missing → `[]`), then non-`scheduleSample` fixture rows; with empty RSVPs / no `q` / no filters → heading "Recently made", CH 101 then MATH 125
- Top bar: Search / Publish / Schedule links; Crimson email top-right
- DESIGN tokens in CSS custom properties; Source Sans 3; no shadows; 1px line card borders; chip colors official `#3F3A36` / student-run `#1F4B3A`; focus ring `#1D4ED8`

**Never:**
- Framework, bundler, login, sidebar, dashboard, live feeds
- Class combobox, From/To/Location/Type/Format filters (stories 1.3–1.5)
- RSVP UI; writing `study-sector.rsvps` or `study-sector.appended` (read-only for Recommendation)
- Topic-outline search; inventing Sessions beyond the fixture
- Copy: "Find your perfect study vibe", "Picked for you", "Verified", "Community", "Description", "About"

## I/O & Edge-Case Matrix

| Scenario | Input / State | Expected Output / Behavior | Error Handling |
|----------|--------------|---------------------------|----------------|
| First load Search | Open `index.html`, no RSVPs, no query params, missing append key | Email top-right `jlee@crimson.ua.edu`; nav Search ink / Publish+Schedule crimson; heading "Recently made"; cards CH 101 then MATH 125 | N/A |
| Schedule sample excluded | Fixture includes py211 `scheduleSample: true` | PY 211 not in Recommendation list | N/A |
| Card content | CH 101 / MATH 125 cards | Title = course; Official/Student-run chip (colored); when with en-dash; where; topicOutline when non-empty; exact fixture copy | Blank `course` → do not render card |
| Shell pages | Open session/publish/schedule.html | Same script order, `data-page`, email painted; relative nav links | Unknown session id → no Session body (detail in 1.2) |
| Responsive | Viewport &lt;720px vs ≥720px | One-col cards + wrapping top bar vs two-col cards | N/A |

</frozen-after-approval>

## Code Map

- `site/` — **does not exist**; create all deliverables here
- `_bmad-output/planning-artifacts/ux-designs/ux-Study Sector-2026-11-11/mockups/key-search.html` — visual reference only; DESIGN/epics win (mock uses wrong search label and frame chrome)
- `_bmad-output/planning-artifacts/architecture/.../ARCHITECTURE-SPINE.md` — AD-1/3/4/6/8 structure and fixture
- `_bmad-output/implementation-artifacts/epic-1-context.md` — distilled Epic 1 constraints
- Do not invent a package.json, router, or second stylesheet

## Tasks & Acceptance

**Execution:**
- [x] `site/seed.js` -- Define `window.STUDY_SECTOR` with `email`, `now: 'Thu 7:00 PM'`, and the three fixture rows using en-dash `when` strings and Official `format` -- single source of Session data
- [x] `site/styles.css` -- CSS variables for colors (incl. official/student-run chips)/type/radius/spacing; top bar with email top-right; card grid (1/2 col at 720px); focus rings; no shadows -- DESIGN tokens live here by hand
- [x] `site/index.html` -- `data-page=search`; top bar; empty main mount for Recommendation; load css→seed→app -- Search entry
- [x] `site/session.html` / `site/publish.html` / `site/schedule.html` -- Matching shells with correct `data-page` and nav current-state -- AC requires four documents
- [x] `site/app.js` -- Paint email top-right on all pages; on search with no `q`/filters and empty RSVPs: read append key (missing→`[]`) then non-sample fixture, render Recently made; skip blank `course`; cards link `session.html?id=` -- Recommendation behavior (read-only storage)
- [x] Manual verify via static HTTP server with `site/` as document root -- `file://` is not the required run

**Acceptance Criteria:**
- Given `site/` served over HTTP, when `index.html` opens, then email and Search/Publish/Schedule appear with Search in ink and no login/logout/sidebar
- Given no RSVPs and no query/filters, when Search loads, then heading is "Recently made", cards are CH 101 then MATH 125, PY 211 absent
- Given those cards, when inspected, then titles/chips/when/where/topics match the fixture text in the story AC
- Given `seed.js`, when `window.STUDY_SECTOR` is read, then email and three sessions match architecture; only seed assigns the global
- Given each of the four HTML documents, when loaded, then script order, `data-page`, relative links, tokens, responsive grid, and focus rings hold

## Implementation Notes

- Created `site/` scaffold: seed, styles, four HTML shells, app.js recommendation renderer (read-only append/RSVP keys).
- Exported app helpers via CommonJS branch for matrix tests without bundling.
- Verified: `node tests/story-1-1.test.cjs` (all matrix rows); HTTP serve on :8765 for index/seed.

## Spec Change Log

## Review Triage Log

- high — fixture `when` en-dash not pinned — pinned exact fixture strings with `–` in Always + seed task — avoids ASCII hyphen breaking later parsers
- medium — append key read vs write ambiguous — Always read missing→`[]`; Never write-only clarified — avoids skipping append merge or inventing writes
- medium — email position unspecified — Always + tasks: top-right — matches UX top bar
- medium — chip colors missing from Always — official/student-run hex in Always + styles task — chips not color-only but colors required

## Design Notes

Agent decisions (user-invisible):
- No Class field or filters on Search in this story — added in 1.3–1.5
- Overview/Drop-in text on cards deferred to 1.5; fixture still stores `format`
- Load Source Sans 3 via Google Fonts `<link>` in each HTML head (system sans fallback if CDN blocked)
- Session/publish/schedule are shells only; Session fact rendering is story 1.2
- Card markup: whole-card `<a>` to `session.html?id=...` so 1.2 can land without rework

## Verification

**Commands:**
- `node tests/story-1-1.test.cjs` -- expected: all matrix checks passed
- `python -m http.server 8765 --directory site` -- expected: GET `/index.html` and `/seed.js` 200

**Manual checks (if no CLI):**
- Open Search over HTTP; confirm Recently made CH 101 then MATH 125, email top-right, nav colors, responsive grid, focus rings
- DevTools: `window.STUDY_SECTOR.sessions` length 3; py211 `scheduleSample === true`

===== END CLAIMS / SPEC =====

Review content: the unified diff below.

Do not invoke any skill, and do not spawn subagents of your own — you are the reviewer. Return your findings as text in your final message; do not route them through any findings-reporting tool the host may offer.

===== BEGIN DIFF =====
﻿diff --git a/site/app.js b/site/app.js
new file mode 100644
index 0000000..51c9295
--- /dev/null
+++ b/site/app.js
@@ -0,0 +1,179 @@
+(function (global) {
+  var APPENDED_KEY = "study-sector.appended";
+  var RSVPS_KEY = "study-sector.rsvps";
+
+  function readJsonArray(key) {
+    try {
+      var raw = global.sessionStorage && global.sessionStorage.getItem(key);
+      if (raw == null || raw === "") return [];
+      var parsed = JSON.parse(raw);
+      return Array.isArray(parsed) ? parsed : [];
+    } catch (err) {
+      return [];
+    }
+  }
+
+  function getAppendedSessions() {
+    return readJsonArray(APPENDED_KEY);
+  }
+
+  function getRsvpIds() {
+    return readJsonArray(RSVPS_KEY);
+  }
+
+  function hasActiveSearchParams(params) {
+    return Boolean(
+      (params.q && String(params.q).trim()) ||
+        params.from ||
+        params.to ||
+        params.where ||
+        params.kind ||
+        params.format
+    );
+  }
+
+  function recommendationSessions(data, appended, rsvpIds, params) {
+    var sessions = data && data.sessions ? data.sessions : [];
+    var appendList = Array.isArray(appended) ? appended : [];
+    var rsvps = Array.isArray(rsvpIds) ? rsvpIds : [];
+
+    if (hasActiveSearchParams(params || {})) {
+      return { heading: null, sessions: [] };
+    }
+
+    if (rsvps.length > 0) {
+      var byId = {};
+      appendList.concat(sessions).forEach(function (s) {
+        if (s && s.id) byId[s.id] = s;
+      });
+      return {
+        heading: "Attended",
+        sessions: rsvps
+          .map(function (id) {
+            return byId[id];
+          })
+          .filter(Boolean),
+      };
+    }
+
+    var list = appendList.concat(
+      sessions.filter(function (s) {
+        return s && !s.scheduleSample;
+      })
+    );
+
+    return { heading: "Recently made", sessions: list };
+  }
+
+  function paintEmail(root, email) {
+    var el = root.querySelector("[data-email]");
+    if (el) el.textContent = email || "";
+  }
+
+  function cardHtml(session) {
+    if (!session || !String(session.course || "").trim()) return "";
+    var kindClass =
+      session.kind === "Student-run"
+        ? "session-card__chip--student-run"
+        : "session-card__chip--official";
+    var topic = session.topicOutline
+      ? '<p class="session-card__topic">' + escapeHtml(session.topicOutline) + "</p>"
+      : "";
+    return (
+      '<a class="session-card" href="session.html?id=' +
+      encodeURIComponent(session.id) +
+      '">' +
+      '<h2 class="session-card__title">' +
+      escapeHtml(session.course) +
+      "</h2>" +
+      '<span class="session-card__chip ' +
+      kindClass +
+      '">' +
+      escapeHtml(session.kind) +
+      "</span>" +
+      '<p class="session-card__when">' +
+      escapeHtml(session.when) +
+      "</p>" +
+      '<p class="session-card__where">' +
+      escapeHtml(session.where) +
+      "</p>" +
+      topic +
+      "</a>"
+    );
+  }
+
+  function escapeHtml(value) {
+    return String(value)
+      .replace(/&/g, "&amp;")
+      .replace(/</g, "&lt;")
+      .replace(/>/g, "&gt;")
+      .replace(/"/g, "&quot;");
+  }
+
+  function renderSearch(root, data) {
+    var mount = root.querySelector("[data-search-results]");
+    if (!mount) return;
+
+    var params = Object.fromEntries(new URLSearchParams(global.location.search));
+    var result = recommendationSessions(
+      data,
+      getAppendedSessions(),
+      getRsvpIds(),
+      params
+    );
+
+    if (!result.heading) {
+      mount.innerHTML = "";
+      return;
+    }
+
+    var cards = result.sessions
+      .map(cardHtml)
+      .filter(Boolean)
+      .join("");
+    mount.innerHTML =
+      '<h1 class="page-title">' +
+      escapeHtml(result.heading) +
+      '</h1><div class="session-grid">' +
+      cards +
+      "</div>";
+  }
+
+  function boot() {
+    var doc = global.document;
+    if (!doc) return;
+    var data = global.STUDY_SECTOR;
+    if (!data) return;
+
+    paintEmail(doc, data.email);
+
+    var page = doc.body && doc.body.getAttribute("data-page");
+    if (page === "search") {
+      renderSearch(doc, data);
+    }
+  }
+
+  var api = {
+    readJsonArray: readJsonArray,
+    getAppendedSessions: getAppendedSessions,
+    getRsvpIds: getRsvpIds,
+    hasActiveSearchParams: hasActiveSearchParams,
+    recommendationSessions: recommendationSessions,
+    cardHtml: cardHtml,
+    paintEmail: paintEmail,
+    renderSearch: renderSearch,
+    boot: boot,
+  };
+
+  if (typeof module !== "undefined" && module.exports) {
+    module.exports = api;
+  }
+
+  if (global.document) {
+    if (global.document.readyState === "loading") {
+      global.document.addEventListener("DOMContentLoaded", boot);
+    } else {
+      boot();
+    }
+  }
+})(typeof window !== "undefined" ? window : globalThis);
diff --git a/site/index.html b/site/index.html
new file mode 100644
index 0000000..2fe3ae7
--- /dev/null
+++ b/site/index.html
@@ -0,0 +1,28 @@
+<!DOCTYPE html>
+<html lang="en">
+  <head>
+    <meta charset="utf-8" />
+    <meta name="viewport" content="width=device-width, initial-scale=1" />
+    <title>Study Sector ΓÇö Search</title>
+    <link rel="preconnect" href="https://fonts.googleapis.com" />
+    <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin />
+    <link
+      href="https://fonts.googleapis.com/css2?family=Source+Sans+3:wght@400;600&display=swap"
+      rel="stylesheet"
+    />
+    <link rel="stylesheet" href="styles.css" />
+  </head>
+  <body data-page="search">
+    <header class="top-bar">
+      <nav class="top-bar__nav" aria-label="Primary">
+        <a href="index.html" aria-current="page">Search</a>
+        <a href="publish.html">Publish</a>
+        <a href="schedule.html">Schedule</a>
+      </nav>
+      <div class="top-bar__email" data-email></div>
+    </header>
+    <main data-search-results></main>
+    <script src="seed.js"></script>
+    <script src="app.js"></script>
+  </body>
+</html>
diff --git a/site/publish.html b/site/publish.html
new file mode 100644
index 0000000..eb64255
--- /dev/null
+++ b/site/publish.html
@@ -0,0 +1,28 @@
+<!DOCTYPE html>
+<html lang="en">
+  <head>
+    <meta charset="utf-8" />
+    <meta name="viewport" content="width=device-width, initial-scale=1" />
+    <title>Study Sector ΓÇö Publish</title>
+    <link rel="preconnect" href="https://fonts.googleapis.com" />
+    <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin />
+    <link
+      href="https://fonts.googleapis.com/css2?family=Source+Sans+3:wght@400;600&display=swap"
+      rel="stylesheet"
+    />
+    <link rel="stylesheet" href="styles.css" />
+  </head>
+  <body data-page="publish">
+    <header class="top-bar">
+      <nav class="top-bar__nav" aria-label="Primary">
+        <a href="index.html">Search</a>
+        <a href="publish.html" aria-current="page">Publish</a>
+        <a href="schedule.html">Schedule</a>
+      </nav>
+      <div class="top-bar__email" data-email></div>
+    </header>
+    <main></main>
+    <script src="seed.js"></script>
+    <script src="app.js"></script>
+  </body>
+</html>
diff --git a/site/schedule.html b/site/schedule.html
new file mode 100644
index 0000000..666a3df
--- /dev/null
+++ b/site/schedule.html
@@ -0,0 +1,28 @@
+<!DOCTYPE html>
+<html lang="en">
+  <head>
+    <meta charset="utf-8" />
+    <meta name="viewport" content="width=device-width, initial-scale=1" />
+    <title>Study Sector ΓÇö Schedule</title>
+    <link rel="preconnect" href="https://fonts.googleapis.com" />
+    <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin />
+    <link
+      href="https://fonts.googleapis.com/css2?family=Source+Sans+3:wght@400;600&display=swap"
+      rel="stylesheet"
+    />
+    <link rel="stylesheet" href="styles.css" />
+  </head>
+  <body data-page="schedule">
+    <header class="top-bar">
+      <nav class="top-bar__nav" aria-label="Primary">
+        <a href="index.html">Search</a>
+        <a href="publish.html">Publish</a>
+        <a href="schedule.html" aria-current="page">Schedule</a>
+      </nav>
+      <div class="top-bar__email" data-email></div>
+    </header>
+    <main></main>
+    <script src="seed.js"></script>
+    <script src="app.js"></script>
+  </body>
+</html>
diff --git a/site/seed.js b/site/seed.js
new file mode 100644
index 0000000..c519d46
--- /dev/null
+++ b/site/seed.js
@@ -0,0 +1,38 @@
+window.STUDY_SECTOR = {
+  email: "jlee@crimson.ua.edu",
+  now: "Thu 7:00 PM",
+  sessions: [
+    {
+      id: "ch101",
+      kind: "Official",
+      format: "Overview",
+      course: "CH 101",
+      when: "Tue 5:00ΓÇô8:00 PM",
+      where: "Lloyd 335",
+      topicOutline: "Stoichiometry and limiting reactant for exam 2.",
+      makerEmail: "",
+      scheduleSample: false,
+    },
+    {
+      id: "math125",
+      kind: "Student-run",
+      course: "MATH 125",
+      when: "Wed 7:00ΓÇô8:30 PM",
+      where: "Gorgas 205",
+      topicOutline: "Related rates. Bring the homework set.",
+      makerEmail: "alex@crimson.ua.edu",
+      scheduleSample: false,
+    },
+    {
+      id: "py211",
+      kind: "Official",
+      format: "Drop-in",
+      course: "PY 211",
+      when: "Thu 6:00ΓÇô8:00 PM",
+      where: "Lloyd 306",
+      topicOutline: "Newton's laws problem set.",
+      makerEmail: "",
+      scheduleSample: true,
+    },
+  ],
+};
diff --git a/site/session.html b/site/session.html
new file mode 100644
index 0000000..c435da0
--- /dev/null
+++ b/site/session.html
@@ -0,0 +1,31 @@
+<!DOCTYPE html>
+<html lang="en">
+  <head>
+    <meta charset="utf-8" />
+    <meta name="viewport" content="width=device-width, initial-scale=1" />
+    <title>Study Sector ΓÇö Session</title>
+    <link rel="preconnect" href="https://fonts.googleapis.com" />
+    <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin />
+    <link
+      href="https://fonts.googleapis.com/css2?family=Source+Sans+3:wght@400;600&display=swap"
+      rel="stylesheet"
+    />
+    <link rel="stylesheet" href="styles.css" />
+  </head>
+  <body data-page="session">
+    <header class="top-bar">
+      <nav class="top-bar__nav" aria-label="Primary">
+        <a href="index.html">Search</a>
+        <a href="publish.html">Publish</a>
+        <a href="schedule.html">Schedule</a>
+      </nav>
+      <div class="top-bar__email" data-email></div>
+    </header>
+    <main>
+      <p><a href="index.html">Back</a></p>
+      <!-- Session facts: story 1.2 -->
+    </main>
+    <script src="seed.js"></script>
+    <script src="app.js"></script>
+  </body>
+</html>
diff --git a/site/styles.css b/site/styles.css
new file mode 100644
index 0000000..1d30d17
--- /dev/null
+++ b/site/styles.css
@@ -0,0 +1,163 @@
+:root {
+  --color-paper: #f7f4ef;
+  --color-ink: #1c1917;
+  --color-muted: #5c564e;
+  --color-crimson: #9e1b32;
+  --color-crimson-foreground: #ffffff;
+  --color-line: #e4ddd4;
+  --color-official: #3f3a36;
+  --color-student-run: #1f4b3a;
+  --color-focus: #1d4ed8;
+
+  --font-family: "Source Sans 3", sans-serif;
+  --font-body-size: 16px;
+  --font-body-weight: 400;
+  --font-body-line: 1.5;
+  --font-title-size: 28px;
+  --font-title-weight: 600;
+  --font-title-line: 1.2;
+  --font-label-size: 13px;
+  --font-label-weight: 600;
+  --font-label-line: 1.3;
+  --font-label-tracking: 0.02em;
+
+  --radius-sm: 6px;
+  --radius-md: 10px;
+
+  --space-1: 4px;
+  --space-2: 8px;
+  --space-3: 12px;
+  --space-4: 16px;
+  --space-6: 24px;
+  --space-page: 24px;
+  --space-gutter: 16px;
+}
+
+*,
+*::before,
+*::after {
+  box-sizing: border-box;
+}
+
+body {
+  margin: 0;
+  min-height: 100vh;
+  background: var(--color-paper);
+  color: var(--color-ink);
+  font-family: var(--font-family);
+  font-size: var(--font-body-size);
+  font-weight: var(--font-body-weight);
+  line-height: var(--font-body-line);
+}
+
+a:focus-visible,
+button:focus-visible,
+.session-card:focus-visible {
+  outline: 2px solid var(--color-focus);
+  outline-offset: 2px;
+}
+
+.top-bar {
+  display: flex;
+  flex-wrap: wrap;
+  align-items: center;
+  justify-content: space-between;
+  gap: var(--space-4);
+  padding: var(--space-4) var(--space-page);
+  border-bottom: 1px solid var(--color-line);
+}
+
+.top-bar__nav {
+  display: flex;
+  flex-wrap: wrap;
+  gap: var(--space-4);
+}
+
+.top-bar__nav a {
+  color: var(--color-crimson);
+  font-size: var(--font-label-size);
+  font-weight: var(--font-label-weight);
+  line-height: var(--font-label-line);
+  letter-spacing: var(--font-label-tracking);
+  text-decoration: none;
+}
+
+.top-bar__nav a[aria-current="page"] {
+  color: var(--color-ink);
+}
+
+.top-bar__email {
+  margin-left: auto;
+  font-size: var(--font-label-size);
+  font-weight: var(--font-label-weight);
+  line-height: var(--font-label-line);
+  letter-spacing: var(--font-label-tracking);
+}
+
+main {
+  padding: var(--space-page);
+}
+
+.page-title {
+  margin: 0 0 var(--space-4);
+  font-size: var(--font-title-size);
+  font-weight: var(--font-title-weight);
+  line-height: var(--font-title-line);
+}
+
+.session-grid {
+  display: grid;
+  grid-template-columns: 1fr;
+  gap: var(--space-gutter);
+}
+
+@media (min-width: 720px) {
+  .session-grid {
+    grid-template-columns: 1fr 1fr;
+  }
+}
+
+.session-card {
+  display: block;
+  padding: var(--space-4);
+  border: 1px solid var(--color-line);
+  border-radius: var(--radius-md);
+  background: var(--color-paper);
+  color: inherit;
+  text-decoration: none;
+}
+
+.session-card__title {
+  margin: 0;
+  font-size: var(--font-title-size);
+  font-weight: var(--font-title-weight);
+  line-height: var(--font-title-line);
+}
+
+.session-card__chip {
+  display: inline-block;
+  margin-top: var(--space-2);
+  font-size: var(--font-label-size);
+  font-weight: var(--font-label-weight);
+  line-height: var(--font-label-line);
+  letter-spacing: var(--font-label-tracking);
+  border-radius: var(--radius-sm);
+}
+
+.session-card__chip--official {
+  color: var(--color-official);
+}
+
+.session-card__chip--student-run {
+  color: var(--color-student-run);
+}
+
+.session-card__when,
+.session-card__where {
+  margin: var(--space-2) 0 0;
+}
+
+.session-card__topic {
+  margin: var(--space-2) 0 0;
+  color: var(--color-muted);
+}
diff --git a/tests/story-1-1.test.cjs b/tests/story-1-1.test.cjs
new file mode 100644
index 0000000..876b5ce
--- /dev/null
+++ b/tests/story-1-1.test.cjs
@@ -0,0 +1,167 @@
+"use strict";
+
+const assert = require("assert");
+const fs = require("fs");
+const path = require("path");
+const { pathToFileURL } = require("url");
+const vm = require("vm");
+
+const root = path.join(__dirname, "..");
+const site = path.join(root, "site");
+
+function loadSeed() {
+  const code = fs.readFileSync(path.join(site, "seed.js"), "utf8");
+  const sandbox = { window: {}, console };
+  vm.runInNewContext(code, sandbox);
+  return sandbox.window.STUDY_SECTOR;
+}
+
+function loadApp() {
+  // Classic browser script; Node loads via CommonJS export branch.
+  return require(path.join(site, "app.js"));
+}
+
+function run(name, fn) {
+  try {
+    fn();
+    console.log("ok -", name);
+  } catch (err) {
+    console.error("FAIL -", name);
+    throw err;
+  }
+}
+
+const data = loadSeed();
+const app = loadApp();
+
+run("seed email and three sessions with en-dash when", () => {
+  assert.strictEqual(data.email, "jlee@crimson.ua.edu");
+  assert.strictEqual(data.now, "Thu 7:00 PM");
+  assert.strictEqual(data.sessions.length, 3);
+  assert.strictEqual(data.sessions[0].id, "ch101");
+  assert.strictEqual(data.sessions[0].when, "Tue 5:00ΓÇô8:00 PM");
+  assert.ok(data.sessions[0].when.includes("\u2013"));
+  assert.strictEqual(data.sessions[0].format, "Overview");
+  assert.strictEqual(data.sessions[0].makerEmail, "");
+  assert.strictEqual(data.sessions[1].id, "math125");
+  assert.strictEqual(data.sessions[1].when, "Wed 7:00ΓÇô8:30 PM");
+  assert.strictEqual(data.sessions[1].makerEmail, "alex@crimson.ua.edu");
+  assert.strictEqual(data.sessions[2].id, "py211");
+  assert.strictEqual(data.sessions[2].scheduleSample, true);
+  assert.strictEqual(data.sessions[2].format, "Drop-in");
+  assert.strictEqual(data.sessions[2].makerEmail, "");
+});
+
+run("matrix: First load Search / Recently made excludes sample", () => {
+  const result = app.recommendationSessions(data, [], [], {});
+  assert.strictEqual(result.heading, "Recently made");
+  assert.deepStrictEqual(
+    result.sessions.map((s) => s.course),
+    ["CH 101", "MATH 125"]
+  );
+  assert.ok(!result.sessions.some((s) => s.id === "py211"));
+});
+
+run("matrix: Schedule sample excluded", () => {
+  const result = app.recommendationSessions(data, [], [], {});
+  assert.ok(data.sessions.some((s) => s.scheduleSample === true));
+  assert.ok(!result.sessions.some((s) => s.scheduleSample));
+});
+
+run("matrix: Card content exact fixture copy + blank course skipped", () => {
+  const result = app.recommendationSessions(data, [], [], {});
+  const ch = result.sessions[0];
+  const math = result.sessions[1];
+  assert.strictEqual(ch.course, "CH 101");
+  assert.strictEqual(ch.kind, "Official");
+  assert.strictEqual(ch.when, "Tue 5:00ΓÇô8:00 PM");
+  assert.strictEqual(ch.where, "Lloyd 335");
+  assert.strictEqual(
+    ch.topicOutline,
+    "Stoichiometry and limiting reactant for exam 2."
+  );
+  assert.strictEqual(math.course, "MATH 125");
+  assert.strictEqual(math.kind, "Student-run");
+  assert.strictEqual(math.when, "Wed 7:00ΓÇô8:30 PM");
+  assert.strictEqual(math.where, "Gorgas 205");
+  assert.strictEqual(
+    math.topicOutline,
+    "Related rates. Bring the homework set."
+  );
+
+  const html = app.cardHtml(ch);
+  assert.ok(html.includes("CH 101"));
+  assert.ok(html.includes("Official"));
+  assert.ok(html.includes("Tue 5:00ΓÇô8:00 PM"));
+  assert.ok(html.includes('href="session.html?id=ch101"'));
+  assert.strictEqual(app.cardHtml({ id: "x", course: "   ", kind: "Official" }), "");
+});
+
+run("matrix: Shell pages ΓÇö four HTML docs load cssΓåÆseedΓåÆapp and paint hooks", () => {
+  const pages = ["index.html", "session.html", "publish.html", "schedule.html"];
+  const expectedPage = {
+    "index.html": "search",
+    "session.html": "session",
+    "publish.html": "publish",
+    "schedule.html": "schedule",
+  };
+  pages.forEach((file) => {
+    const html = fs.readFileSync(path.join(site, file), "utf8");
+    assert.ok(html.includes('href="styles.css"'), file + " styles");
+    assert.ok(html.includes('src="seed.js"'), file + " seed");
+    assert.ok(html.includes('src="app.js"'), file + " app");
+    assert.ok(
+      html.indexOf("styles.css") < html.indexOf("seed.js") &&
+        html.indexOf("seed.js") < html.indexOf("app.js"),
+      file + " order"
+    );
+    assert.ok(html.includes('data-page="' + expectedPage[file] + '"'), file + " data-page");
+    assert.ok(html.includes("data-email"), file + " email mount");
+    assert.ok(html.includes('href="index.html"'), file + " relative search");
+    assert.ok(html.includes('href="publish.html"'), file + " relative publish");
+    assert.ok(html.includes('href="schedule.html"'), file + " relative schedule");
+  });
+
+  const fakeRoot = {
+    querySelector(sel) {
+      if (sel === "[data-email]") return this._email;
+      return null;
+    },
+    _email: { textContent: "" },
+  };
+  app.paintEmail(fakeRoot, data.email);
+  assert.strictEqual(fakeRoot._email.textContent, "jlee@crimson.ua.edu");
+});
+
+run("matrix: Responsive tokens present in CSS", () => {
+  const css = fs.readFileSync(path.join(site, "styles.css"), "utf8");
+  assert.ok(css.includes("@media (min-width: 720px)"));
+  assert.ok(css.includes("grid-template-columns: 1fr 1fr"));
+  assert.ok(css.includes("flex-wrap: wrap"));
+  assert.ok(css.includes("--color-focus: #1d4ed8"));
+  assert.ok(css.includes("--color-official: #3f3a36"));
+  assert.ok(css.includes("--color-student-run: #1f4b3a"));
+  assert.ok(!/box-shadow/i.test(css));
+});
+
+run("append missing treated as [] and prepended when present", () => {
+  const appended = [
+    {
+      id: "mis430",
+      kind: "Student-run",
+      course: "MIS 430",
+      when: "Thu 4:00ΓÇô5:00 PM",
+      where: "Gorgas 101",
+      topicOutline: "x",
+      scheduleSample: false,
+    },
+  ];
+  const result = app.recommendationSessions(data, appended, [], {});
+  assert.deepStrictEqual(
+    result.sessions.map((s) => s.course),
+    ["MIS 430", "CH 101", "MATH 125"]
+  );
+});
+
+console.log("\nAll story 1.1 matrix checks passed.");
+console.log("site URL base (file):", pathToFileURL(path.join(site, "index.html")).href);

===== END DIFF =====
