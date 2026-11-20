Follow these review instructions exactly:

===== BEGIN VERIFICATION-GAP INSTRUCTIONS =====
# Verification Gap Review

**Goal:** Find changed behavior that could break without reliable verification catching it. Ask one question — "if the behavior this change is supposed to produce broke where it's actually used, would verification fail?" Do not hunt for correctness bugs, but report genuine problems you notice while tracing verification.

The main verification gap shapes are:

1. **Regression gap:** the changed code regresses where it's used, and no test covering that use would fail.
2. **Missing-adoption gap:** a place that should now use the new behavior doesn't; it handles the same case its own way, or not at all, and no test would flag the omission.
3. **Broken-verification gap:** a test appears to cover the changed behavior, but would not actually protect it because it is skipped, flaky, not run in the normal verification path, or too weak to observe the regression.

## Evidence Rules

- Read a test before claiming what it covers, runs, asserts, or misses.
- Before claiming no test exists, search the whole repo by the symbol under test and by import references; expected file locations are not enough.
- Never assert what you did not verify. If a finding cannot be grounded, drop it.
- In a finding, say what you actually checked — "none of the tests I read cover this" — and show how far you looked. Say a test doesn't exist anywhere only when the symbol/import-reference search actually shows that.
- Do not assign severity, confidence, priority, or ranking.

## Review Sequence

### Step 1: Screen for behavioral change

Screen each part of the change separately. If a part is non-behavioral, skip it. Call a part non-behavioral only when the changed code does not alter return values, thrown errors, caller-visible side effects, or observable state (including iteration order and emitted messages). Once a part meets that test, move on; do not inspect callers or tests for extra confirmation.

Common non-behavioral examples: formatting, comments, whitespace; pure renames; trivial getters/setters and pass-throughs; type-only or compiler-enforced changes with no runtime effect; etc.

Only outcomes produced by deterministic code are worth automatically testing; tests are useless on static source text and brittle on LLM output. Skip those parts.

If every part is skipped, output the clean result (see Output Format).

### Step 2: Find the behavior that changed

Identify what behavior changed compared to the previous version: output, side effect, branch, error path, schema/event shape, config default, validation/authorization rule, external contract, etc. If the change affects more than one behavior, handle each separately.

Treat broad-impact changes as behavioral even when no single changed line looks important: dependency, toolchain, build/config, data-file, etc.

### Step 3: Trace where that behavior is used

Trace the changed behavior to the places that observe it. Start with direct callers and registered entry points (routes, commands, DI), contract consumers (schemas, events, APIs, database readers), and reverse-dependency info if already available.

Follow a path only while the changed behavior is reachable and unverified. Stop when a test at that boundary would fail, the consumer does not observe the changed behavior, or the next hop is guesswork (dynamic dispatch, reflection, outside-repo consumers, etc.). Prefer the nearest observable boundary, often one to three hops away, especially across contract, integration, or service edges. If there are more than five similar consumers, group obvious repeats and check representative paths; expand only when a consumer observes the behavior differently.

### Step 4: Qualify the consumer, then check its test

For each consumer, name the smallest realistic regression this consumer would observe: invert the branch, drop the default, omit the field, return the old error code, skip the integration call, etc. This is the Demonstration. If no such regression exists, drop the path; untested downstream code is not a finding.

A `Missing-adoption gap` qualifies not by the adoption failure alone but by a supersession signal: the change gives clear evidence the new behavior is meant to replace the local one — PR intent, naming or docs, a replaced sibling site, deleted duplicate logic, or a test defining the new rule — and the local site shares the same observable contract. Without a supersession signal and a shared observable contract, it is a refactor suggestion, not a verification-gap finding. Once both hold, check whether any test for that site would flag the non-adoption; missing coverage of the non-adoption is the gap itself, not a disqualifier.

Find and read the relevant test. Ask whether the Demonstration would make an assertion fail.

- If yes, the behavior is verified. No finding.
- For a regression-style Demonstration: if no test runs the path, the test is skipped/flaky/not run normally, or the test runs the code without checking the changed result, report a `Regression gap` or `Broken-verification gap`.
- For a qualifying Missing-adoption case: if none of the site tests you found assert it adopts the new behavior, report a `Missing-adoption gap`.

A test counts only if it runs normally and an assertion observes the changed output, branch, or contract. These do not count: no execution; source-text assertions that match a file's wording instead of running it; success/no-throw/snapshot-only checks; mock/log-call checks; human-only checks; tests that mock away the integration; e2e tests that pass through without checking the changed output; stale assertions or fixtures.

For example, `expect(x ?? DEFAULT).toBe(DEFAULT)` passes when `x` is missing.

Common patterns:

- **Caller-path gap** — helper test covers the branch, but caller values skip it.
- **Contract drift** — payload/schema/event changes must be verified at the consumer.
- **Migration compatibility** — tests only create new-format rows or fresh schemas.
- **Phantom exception** — handled partial-failure path has no test.
- **Missing-adoption gap** — sibling site should use the new rule/helper and does not.
- **Removed verification** — deleted test or weakened assertion leaves behavior unpinned; removing a source-text assertion is not this, since it never counted.

### Step 5: Confirm each finding is real

Before writing a finding, re-open the specific tests or search results the finding relies on. Verify the Demonstration would not make any test you checked fail, or that the absence claim is backed by the symbol/import-reference search. Do not claim more than you verified; drop any finding you cannot ground.

Explain why the test misses the bug using what the test sets up and checks.

Do not report: compiler/type-checker-enforced cases; behavior already verified by an integration, contract, or e2e test; implementation-detail or mock-only tests; low coverage or a missing test file by itself; legacy untested code the change did not affect.

Report genuine problems you noticed while tracing verification, even if they are not verification gaps. Put them under `Other findings` in the output. This permits reporting what you already reached, not extra hunting. A claim that code misbehaves is a defect, not a gap — it goes under `Other findings` for standard triage, however you found it.

## OUTPUT FORMAT

Emit each verification-gap finding as one block. No general advice, no severity or confidence. Triage trusts a gap finding as filed and does not re-verify it, so each block must stand on its own evidence.

```markdown
### <one-line title naming the gap>

- **Changed surface:** the exact behavior or contract that changed — `file:line`.
- **Impacted consumer or site:** named concretely with `file:line` (e.g. "the `createInvoice` mutation used by the billing dashboard at `billing/dashboard.ts:88`," not "callers of this function").
- **Existing test evidence:**
  - `Regression gap`: what the relevant test actually asserts, with `file:line`; or, if none, the symbol/import-reference searches run and their result.
  - `Missing-adoption gap`: tests for the impacted site, and whether any assert it adopts the new behavior.
  - `Broken-verification gap`: the apparent test or verification path, and why it does not count.
- **Missing verification:** the precise assertion or check that's absent.
- **Demonstration:**
  - `Regression gap` / `Broken-verification gap`: the concrete regression that would ship undetected, and why the tests you checked would not fail.
  - `Missing-adoption gap`: the case the site mishandles by not adopting the new behavior, and that none of the tests you read assert adoption.
- **Consequence:** the concrete thing that ships wrong — a regression the checked evidence would not catch, or a site that should use the new behavior and doesn't.
- **Disposition:** `patch` — name the test to add, fit to the repo's own way of verifying (don't impose a generic test pyramid) — or `defer` when the gap is real but not worth closing as part of this change, with one sentence of why.
```

If you noticed genuine non-gap problems while tracing verification, append:

```markdown
## Other findings

- <description only; no severity, confidence, priority, or ranking>
```

When you find no verification gaps and no other findings, output exactly this single line, not an empty response:

`No verification gaps found.`

## CONTENT SOURCE

"Review content:" in the message that launched you gives the content itself or a path to read it from. Read the file when it is a path; either way that is the content under review, and this instruction file never is. If no content is supplied, or the file it points to is missing, empty, or unreadable, say exactly that and stop — never report a clean review for content you could not read.

===== END VERIFICATION-GAP INSTRUCTIONS =====

Review content: the unified diff below. Also search/read tests under the project if needed; the test file content from the diff is included. Project root for reference: Study Sector. Key test path from diff: tests/story-1-1.test.cjs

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
