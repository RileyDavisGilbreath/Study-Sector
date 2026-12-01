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

run("cards show Overview on CH 101, not on MATH 125", () => {
  const ch = app.cardHtml(app.findSessionById(data, "ch101"), new URLSearchParams());
  const math = app.cardHtml(app.findSessionById(data, "math125"), new URLSearchParams());
  assert.ok(ch.includes("Overview"));
  assert.ok(!math.includes("Overview") && !math.includes("Drop-in"));
});

run("Format Overview → upcoming Overview sessions including PY 105", () => {
  const view = app.searchView(data, { format: "Overview" });
  assert.strictEqual(view.heading, "Filtered");
  assert.ok(view.sessions.every((s) => s.format === "Overview"));
  assert.ok(view.sessions.every((s) => !app.isSessionOver(s, data.now)));
  assert.ok(view.sessions.some((s) => s.id === "py105"));
  assert.ok(!view.sessions.some((s) => s.id === "ch101"));
});

run("Format Drop-in → Drop-in sessions including PY 211", () => {
  const view = app.searchView(data, { format: "Drop-in" });
  assert.ok(view.sessions.every((s) => s.format === "Drop-in"));
  assert.ok(view.sessions.some((s) => s.id === "py211"));
  const py = view.sessions.find((s) => s.id === "py211");
  assert.ok(app.cardHtml(py, new URLSearchParams()).includes("Drop-in"));
});

run("Format Overview + Type Student-run → empty", () => {
  const view = app.searchView(data, {
    format: "Overview",
    kind: "Student-run",
  });
  assert.strictEqual(view.emptyMessage, "No sessions match that.");
});

run("Session page shows Official+Overview / Student-run+maker no format", () => {
  const ch = app.sessionDetailHtml(app.findSessionById(data, "ch101"));
  const math = app.sessionDetailHtml(app.findSessionById(data, "math125"));
  assert.ok(ch.includes("Official") && ch.includes("Overview"));
  assert.ok(!ch.includes("Session maker"));
  assert.ok(math.includes("Student-run") && math.includes("alex@crimson.ua.edu"));
  assert.ok(!math.includes("Overview") && !math.includes("Drop-in"));
});

run("search has Format select; back keeps format", () => {
  const html = fs.readFileSync(path.join(site, "search.html"), "utf8");
  assert.ok(html.includes("data-format"));
  assert.ok(html.includes("Overview") && html.includes("Drop-in"));
  assert.strictEqual(
    app.backHref(new URLSearchParams("format=Overview")),
    "search.html?format=Overview"
  );
});

console.log("\nAll story 1.5 checks passed.");
