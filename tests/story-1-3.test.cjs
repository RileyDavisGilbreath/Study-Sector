"use strict";

const assert = require("assert");
const fs = require("fs");
const path = require("path");
const vm = require("vm");

const site = path.join(__dirname, "..", "site");
const app = require(path.join(site, "app.js"));

function loadSeed() {
  const sandbox = { window: {} };
  vm.runInNewContext(fs.readFileSync(path.join(site, "seed.js"), "utf8"), sandbox);
  return sandbox.window.STUDY_SECTOR;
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

run("class list includes core courses and schedule sample", () => {
  const names = app.classNames(data);
  assert.ok(names.includes("CH 101"));
  assert.ok(names.includes("MATH 125"));
  assert.ok(names.includes("PY 211"));
  assert.ok(names.includes("MIS 200"));
  assert.ok(names.length >= 12);
});

run("empty q → Recently made without PY 211; full class options", () => {
  const view = app.searchView(data, {});
  assert.strictEqual(view.heading, "Recently made");
  const courses = view.sessions.map((s) => s.course);
  assert.ok(courses.includes("PY 105"));
  assert.ok(courses.includes("MATH 126"));
  assert.ok(!courses.includes("PY 211"));
  assert.ok(view.sessions.every((s) => !app.isSessionOver(s, data.now)));
  const options = app.matchingClassNames(data, "");
  assert.ok(options.includes("PY 211"));
});

run("q=CH → past-only class → empty until RSVP", () => {
  const view = app.searchView(data, { q: "CH" });
  assert.strictEqual(view.emptyMessage, "No sessions match that.");
  assert.deepStrictEqual(view.sessions, []);
});

run("q=math / q=py keep upcoming (+ sample) only", () => {
  const mathIds = app.searchView(data, { q: "math" }).sessions.map((s) => s.id);
  assert.ok(!mathIds.includes("math125"));
  assert.ok(mathIds.includes("math126"));
  const pyIds = app.searchView(data, { q: "py" }).sessions.map((s) => s.id);
  assert.ok(pyIds.includes("py211"));
  assert.ok(pyIds.includes("py105"));
});

run("q=limiting matches topic only → no sessions message", () => {
  const view = app.searchView(data, { q: "limiting" });
  assert.strictEqual(view.emptyMessage, "No sessions match that.");
  assert.deepStrictEqual(view.sessions, []);
  assert.deepStrictEqual(view.classOptions, []);
});

run("search has Class label, custom class menu, view-all, no Search button", () => {
  const html = fs.readFileSync(path.join(site, "search.html"), "utf8");
  assert.ok(html.includes(">Class<"));
  assert.ok(html.includes("data-class-input"));
  assert.ok(html.includes("data-class-menu"));
  assert.ok(!html.includes("<datalist"));
  assert.ok(html.includes("data-view-all"));
  assert.ok(!html.includes('type="submit"'));
});

run("card with q keeps q on session href", () => {
  const href = app.sessionHref(
    app.findSessionById(data, "py105"),
    new URLSearchParams("q=PY")
  );
  assert.ok(href.includes("id=py105"));
  assert.ok(href.includes("q=PY"));
});

console.log("\nAll story 1.3 checks passed.");
