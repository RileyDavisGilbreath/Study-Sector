Conduct a review of CONTENT.
Look for what's missing, not only what's wrong.
Compute your finding floor N from the diff file's size: N = min(floor(sqrt(kB) + 1), 10), where kB is the file's size in kilobytes. State the arithmetic in one line, then find at least N issues to fix or improve.
Output a Markdown list of findings only — no severity, priority, or ranking.
If the content is empty, stop and say so.
If you have zero findings, re-check and keep thinking; do not stop with an empty list.

CONTENT: the unified diff below.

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
