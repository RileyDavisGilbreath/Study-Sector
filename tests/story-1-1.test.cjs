"use strict";

const assert = require("assert");
const fs = require("fs");
const path = require("path");
const { pathToFileURL } = require("url");
const vm = require("vm");

const root = path.join(__dirname, "..");
const site = path.join(root, "site");

function loadSeed() {
  const code = fs.readFileSync(path.join(site, "seed.js"), "utf8");
  const sandbox = { window: {}, console };
  vm.runInNewContext(code, sandbox);
  return sandbox.window.STUDY_SECTOR;
}

function loadApp() {
  // Classic browser script; Node loads via CommonJS export branch.
  return require(path.join(site, "app.js"));
}

function run(name, fn) {
  try {
    fn();
    console.log("ok -", name);
  } catch (err) {
    console.error("FAIL -", name);
    throw err;
  }
}

const data = loadSeed();
const app = loadApp();

run("seed email and catalog with en-dash when", () => {
  assert.strictEqual(data.email, "jlee@crimson.ua.edu");
  assert.strictEqual(data.now, "Thu 7:00 PM");
  assert.ok(data.sessions.length >= 12, "catalog should feel full");
  assert.strictEqual(data.sessions[0].id, "ch101");
  assert.strictEqual(data.sessions[0].when, "Tue, Nov 17th, 5:00–8:00 PM");
  assert.ok(data.sessions[0].when.includes("\u2013"));
  assert.strictEqual(data.sessions[0].format, "Overview");
  assert.strictEqual(data.sessions[0].makerEmail, "");
  assert.strictEqual(data.sessions[1].id, "math125");
  assert.strictEqual(data.sessions[1].when, "Wed, Nov 18th, 7:00–8:30 PM");
  assert.strictEqual(data.sessions[1].makerEmail, "alex@crimson.ua.edu");
  assert.strictEqual(data.sessions[2].id, "py211");
  assert.strictEqual(data.sessions[2].scheduleSample, true);
  assert.strictEqual(data.sessions[2].format, "Drop-in");
  assert.strictEqual(data.sessions[2].makerEmail, "");
  assert.strictEqual(data.sessions.filter((s) => s.scheduleSample).length, 1);
});

run("matrix: First load Search / Recently made excludes sample and past", () => {
  const result = app.recommendationSessions(data, [], [], {});
  assert.strictEqual(result.heading, "Recently made");
  const courses = result.sessions.map((s) => s.course);
  assert.ok(courses.includes("PY 105"));
  assert.ok(courses.includes("MATH 126"));
  assert.ok(result.sessions.every((s) => !app.isSessionOver(s, data.now)));
  assert.ok(!result.sessions.some((s) => s.id === "py211"));
  assert.ok(!courses.includes("CH 101"));
});

run("matrix: Schedule sample excluded", () => {
  const result = app.recommendationSessions(data, [], [], {});
  assert.ok(data.sessions.some((s) => s.scheduleSample === true));
  assert.ok(!result.sessions.some((s) => s.scheduleSample));
});

run("view=all lists upcoming sessions including schedule sample", () => {
  const view = app.searchView(data, { view: "all" });
  assert.strictEqual(view.heading, "All sessions");
  assert.ok(view.sessions.every((s) => !app.isSessionOver(s, data.now)));
  assert.ok(view.sessions.some((s) => s.course === "MIS 200"));
  assert.ok(view.sessions.some((s) => s.scheduleSample === true));
  assert.ok(!view.sessions.some((s) => s.course === "CH 101"));
});

run("matrix: Card content exact fixture copy + blank course skipped", () => {
  const result = app.recommendationSessions(data, [], [], {});
  const ch = app.findSessionById(data, "ch101");
  const math = app.findSessionById(data, "math125");
  assert.strictEqual(ch.course, "CH 101");
  assert.strictEqual(ch.kind, "Official");
  assert.strictEqual(ch.when, "Tue, Nov 17th, 5:00–8:00 PM");
  assert.strictEqual(ch.where, "Lloyd 335");
  assert.strictEqual(
    ch.topicOutline,
    "Stoichiometry and limiting reactant for exam 2."
  );
  assert.strictEqual(math.course, "MATH 125");
  assert.strictEqual(math.kind, "Student-run");
  assert.strictEqual(math.when, "Wed, Nov 18th, 7:00–8:30 PM");
  assert.strictEqual(math.where, "Gorgas 205");
  assert.strictEqual(
    math.topicOutline,
    "Related rates. Bring the homework set."
  );

  const html = app.cardHtml(ch);
  assert.ok(html.includes("CH 101"));
  assert.ok(html.includes("Official"));
  assert.ok(html.includes("Tue, Nov 17th, 5:00–8:00 PM"));
  assert.ok(html.includes('href="session.html?id=ch101"'));
  assert.strictEqual(app.cardHtml({ id: "x", course: "   ", kind: "Official" }), "");
});

run("title page is index with Enter into Search", () => {
  const html = fs.readFileSync(path.join(site, "index.html"), "utf8");
  assert.ok(html.includes('data-page="title"'));
  assert.ok(html.includes("Study Sector"));
  assert.ok(html.includes('href="search.html"'));
  assert.ok(html.includes("images/title-hero.jpg"));
  assert.ok(fs.existsSync(path.join(site, "images", "title-hero.jpg")));
});

run("matrix: Shell pages — four HTML docs load css→seed→app and paint hooks", () => {
  const pages = ["search.html", "session.html", "publish.html", "schedule.html"];
  const expectedPage = {
    "search.html": "search",
    "session.html": "session",
    "publish.html": "publish",
    "schedule.html": "schedule",
  };
  pages.forEach((file) => {
    const html = fs.readFileSync(path.join(site, file), "utf8");
    assert.ok(html.includes('href="styles.css"'), file + " styles");
    assert.ok(html.includes('src="seed.js"'), file + " seed");
    assert.ok(html.includes('src="app.js"'), file + " app");
    assert.ok(
      html.indexOf("styles.css") < html.indexOf("seed.js") &&
        html.indexOf("seed.js") < html.indexOf("app.js"),
      file + " order"
    );
    assert.ok(html.includes('data-page="' + expectedPage[file] + '"'), file + " data-page");
    assert.ok(html.includes("data-email"), file + " email mount");
    assert.ok(html.includes('href="search.html"'), file + " relative search");
    assert.ok(html.includes('href="publish.html"'), file + " relative publish");
    assert.ok(html.includes('href="schedule.html"'), file + " relative schedule");
  });

  const emailEl = { textContent: "" };
  const fakeRoot = {
    querySelectorAll(sel) {
      return sel === "[data-email]" ? [emailEl] : [];
    },
  };
  app.paintEmail(fakeRoot, data.email);
  assert.strictEqual(emailEl.textContent, "jlee@crimson.ua.edu");
});

run("matrix: Responsive tokens present in CSS", () => {
  const css = fs.readFileSync(path.join(site, "styles.css"), "utf8");
  assert.ok(css.includes("@media (min-width: 720px)"));
  assert.ok(css.includes("grid-template-columns: 1fr 1fr"));
  assert.ok(css.includes("flex-wrap: wrap"));
  assert.ok(css.includes("--color-focus: #1d4ed8"));
  assert.ok(css.includes("--color-official: #3f3a36"));
  assert.ok(css.includes("--color-student-run: #1f4b3a"));
  assert.ok(!/box-shadow/i.test(css));
});

run("append missing treated as [] and prepended when present", () => {
  const appended = [
    {
      id: "mis430",
      kind: "Student-run",
      course: "MIS 430",
      when: "Fri 4:00–5:00 PM",
      where: "Gorgas 101",
      topicOutline: "x",
      scheduleSample: false,
    },
  ];
  const result = app.recommendationSessions(data, appended, [], {});
  assert.strictEqual(result.sessions[0].course, "MIS 430");
  assert.ok(result.sessions.every((s) => !app.isSessionOver(s, data.now)));
  assert.ok(result.sessions.length <= 5);
});

run("renderSearch paints Recently made into mount (no active params)", () => {
  const mount = { innerHTML: "stale" };
  const fakeDoc = {
    querySelector(sel) {
      return sel === "[data-search-results]" ? mount : null;
    },
  };
  const prev = global.location;
  global.location = { search: "" };
  try {
    app.renderSearch(fakeDoc, data);
  } finally {
    global.location = prev;
  }
  assert.ok(mount.innerHTML.includes("Recently made"));
  assert.ok(mount.innerHTML.includes("PY 105"));
  assert.ok(mount.innerHTML.includes("MATH 126"));
  assert.ok(!mount.innerHTML.includes("PY 211"));
});

console.log("\nAll story 1.1 matrix checks passed.");
console.log("site URL base (file):", pathToFileURL(path.join(site, "index.html")).href);
