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

run("past Tue range hides CH 101", () => {
  const view = app.searchView(data, {
    from: "Tue 5:00 PM",
    to: "Tue 8:00 PM",
  });
  assert.strictEqual(view.emptyMessage, "No sessions match that.");
});

run("Fri afternoon includes PY 105, not past MATH 125", () => {
  const view = app.searchView(data, {
    from: "Fri 2:00 PM",
    to: "Fri 6:00 PM",
  });
  const ids = view.sessions.map((s) => s.id);
  assert.ok(ids.includes("py105"));
  assert.ok(ids.includes("math126"));
  assert.ok(!ids.includes("math125"));
  assert.ok(!ids.includes("ch101"));
});

run("Thu 6–8 PM → includes PY 211", () => {
  const view = app.searchView(data, {
    from: "Thu 6:00 PM",
    to: "Thu 8:00 PM",
  });
  assert.ok(view.sessions.map((s) => s.id).includes("py211"));
});

run("Session starting exactly at To is outside the window", () => {
  assert.strictEqual(
    app.sessionMatchesFilters(app.findSessionById(data, "py211"), {
      from: "Thu 12:00 PM",
      to: "Thu 6:00 PM",
    }),
    false
  );
});

run("To before From → no matches", () => {
  const view = app.searchView(data, {
    from: "Wed 9:00 PM",
    to: "Tue 5:00 PM",
  });
  assert.strictEqual(view.emptyMessage, "No sessions match that.");
});

run("only From → range inactive, Recently made", () => {
  const view = app.searchView(data, { from: "Tue 5:00 PM" });
  assert.strictEqual(view.heading, "Recently made");
  assert.ok(view.sessions.map((s) => s.id).includes("py105"));
  assert.ok(view.sessions.every((s) => !app.isSessionOver(s, data.now)));
  assert.ok(!view.sessions.some((s) => s.scheduleSample));
});

run("Location Gorgas / Type Student-run keep upcoming only", () => {
  const gorgas = app.searchView(data, { where: "Gorgas" }).sessions.map((s) => s.id);
  assert.ok(gorgas.includes("math126"));
  assert.ok(!gorgas.includes("math125"));
  assert.ok(
    gorgas.every((id) => {
      const s = data.sessions.find((row) => row.id === id);
      return s && /gorgas/i.test(s.where);
    })
  );
  const student = app.searchView(data, { kind: "Student-run" }).sessions;
  assert.ok(student.every((s) => s.kind === "Student-run"));
  assert.ok(student.every((s) => !app.isSessionOver(s, data.now)));
  assert.ok(student.some((s) => s.id === "mis200" || s.id === "psy201"));
});

run("Class CH + Thu range → no matches", () => {
  const view = app.searchView(data, {
    q: "CH",
    from: "Thu 6:00 PM",
    to: "Thu 8:00 PM",
  });
  assert.strictEqual(view.emptyMessage, "No sessions match that.");
});

run("bad when excluded when range active", () => {
  const bad = {
    id: "x",
    kind: "Official",
    course: "X 1",
    when: "sometime soon",
    where: "Here",
    topicOutline: "",
    scheduleSample: false,
  };
  assert.strictEqual(
    app.sessionMatchesFilters(bad, {
      from: "Tue 5:00 PM",
      to: "Tue 8:00 PM",
    }),
    false
  );
});

run("search has From/To/Location/Type hidden until disclosure opens", () => {
  const html = fs.readFileSync(path.join(site, "search.html"), "utf8");
  assert.ok(html.includes("data-filters-disclosure"));
  assert.ok(html.includes("Sort options"));
  assert.ok(html.includes(">From<") || html.includes('id="from-legend"'));
  assert.ok(html.includes("data-from-day"));
  assert.ok(html.includes("data-to-day"));
  assert.ok(html.includes(">Location<"));
  assert.ok(html.includes(">Type<"));
  assert.ok(!html.includes("Filter button"));
  assert.ok(!/>Filter</.test(html));
});

console.log("\nAll story 1.4 checks passed.");
