"use strict";

const assert = require("assert");
const fs = require("fs");
const path = require("path");
const vm = require("vm");

const site = path.join(__dirname, "..", "site");

function mockStorage() {
  const store = {};
  return {
    getItem(k) {
      return Object.prototype.hasOwnProperty.call(store, k) ? store[k] : null;
    },
    setItem(k, v) {
      store[k] = String(v);
    },
    removeItem(k) {
      delete store[k];
    },
  };
}

global.sessionStorage = mockStorage();
delete require.cache[require.resolve(path.join(site, "app.js"))];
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

function courses(view) {
  return view.sessions.map((s) => s.course);
}

run("no file → prompt for photo when a question is typed", () => {
  const empty = app.scheduleView(data, "", false);
  assert.deepStrictEqual(empty.sessions, []);
  assert.strictEqual(empty.message, null);
  const view = app.scheduleView(data, "before Thu 6:00 PM", false);
  assert.deepStrictEqual(view.sessions, []);
  assert.strictEqual(view.message, app.SCHEDULE_NEEDS_PHOTO);
  assert.strictEqual(view.note, null);
});

run("full weekday names parse like abbreviations", () => {
  const view = app.scheduleView(data, "after Wednesday 8:00 PM", true);
  assert.ok(courses(view).includes("PY 211"));
  assert.ok(!courses(view).includes("CH 101"));
});

run("file + empty/no weekday → needs a day + photo note", () => {
  const empty = app.scheduleView(data, "", true);
  assert.deepStrictEqual(empty.sessions, []);
  assert.strictEqual(empty.message, app.SCHEDULE_NEEDS_DAY);
  assert.strictEqual(empty.note, app.SCHEDULE_PHOTO_NOTE);
  const poetry = app.scheduleView(data, "poetry after lunch", true);
  assert.strictEqual(poetry.message, app.SCHEDULE_NEEDS_DAY);
  assert.deepStrictEqual(poetry.sessions, []);
});

run("manual mode uses manual note, not photo note", () => {
  const view = app.scheduleView(data, "Thu", true, {
    mode: "manual",
    manual: { day: "Thu", from: "12:00 PM", to: "8:30 PM" },
  });
  assert.strictEqual(view.note, app.SCHEDULE_MANUAL_NOTE);
  assert.ok(courses(view).includes("PY 211"));
  const html = app.freebusyHtml("manual", {
    day: "Thu",
    from: "12:00 PM",
    to: "8:30 PM",
  });
  assert.ok(html.includes("Free"));
  assert.ok(html.includes("Thu"));
  assert.ok(!html.includes("Mon 9:00"));
});

run("past roster sessions stay out of Schedule matches", () => {
  const view = app.scheduleView(data, "before Thu 6:00 PM", true);
  assert.ok(!courses(view).includes("CH 101"));
  assert.ok(!courses(view).includes("MATH 125"));
  assert.strictEqual(view.message, app.SCHEDULE_NO_MATCH);
  assert.strictEqual(view.note, app.SCHEDULE_PHOTO_NOTE);
});

run("after Wed 8:00 PM keeps PY 211; busy MATH 126 is a conflict", () => {
  const view = app.scheduleView(data, "after Wed 8:00 PM", true);
  assert.ok(courses(view).includes("PY 211"));
  assert.ok(view.sessions.some((s) => s.scheduleSample === true));
  assert.ok(!courses(view).includes("MATH 126"));
  assert.ok(view.clashes.some((s) => s.id === "math126"));
  assert.ok(!view.clashes.some((s) => s.id === "py105"));
  assert.strictEqual(view.note, app.SCHEDULE_PHOTO_NOTE);
});

run("Thu alone includes PY 211 inside free window", () => {
  const view = app.scheduleView(data, "Thu", true);
  assert.ok(view.sessions.some((s) => s.id === "py211"));
  assert.ok(
    view.sessions.every((s) => {
      const interval = app.parseWhen(s.when);
      const thu = 3 * 24 * 60;
      return interval && interval.start <= thu + 24 * 60 - 1 && interval.end >= thu;
    })
  );
  assert.strictEqual(view.note, app.SCHEDULE_PHOTO_NOTE);
});

run("manual free ending at 6:00 PM excludes PY 211 starting at 6:00", () => {
  const view = app.scheduleView(data, "Thu", true, {
    mode: "manual",
    manual: { day: "Thu", from: "12:00 PM", to: "6:00 PM" },
  });
  assert.ok(!courses(view).includes("PY 211"));
  assert.strictEqual(view.message, app.SCHEDULE_NO_MATCH);
});

run("matching question returns why line", () => {
  const view = app.scheduleView(data, "after Wed 8:00 PM", true);
  assert.ok(view.sessions.length > 0);
  assert.strictEqual(view.why, "Fits your free time: after Wed 8:00 PM");
});

run("schedule.html has consent, modes, and result mount", () => {
  const html = fs.readFileSync(path.join(site, "schedule.html"), "utf8");
  assert.ok(html.includes("free/busy"));
  assert.ok(html.includes("What do you need"));
  assert.ok(html.includes("data-schedule-consent-check"));
  assert.ok(html.includes("data-schedule-mode"));
  assert.ok(html.includes('for="schedule-photo"'));
  assert.ok(html.includes("data-schedule-need"));
  assert.ok(html.includes("data-schedule-photo"));
  assert.ok(html.includes("data-schedule-delete"));
  assert.ok(html.includes("data-schedule-results"));
  assert.ok(html.includes("Full Search is always available"));
  assert.ok(!html.includes("Let AI scan your week"));
  assert.ok(!html.includes("Analyzing"));
});

run("card links to session without writing storage hooks in view", () => {
  const view = app.scheduleView(data, "Thu", true);
  const card = app.cardHtml(view.sessions[0], new URLSearchParams());
  assert.ok(card.includes("session.html?id=py211"));
  assert.strictEqual(app.getAppendedSessions().length, 0);
  assert.deepStrictEqual(app.getRsvpIds(), []);
});

console.log("\nAll story 4 schedule checks passed.");
