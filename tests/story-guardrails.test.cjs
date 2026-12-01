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

run("seed sessions have last updated", () => {
  assert.ok(data.sessions.every((s) => s.updatedAt));
  const html = app.sessionDetailHtml(app.findSessionById(data, "ch101"));
  assert.ok(html.includes("Last updated"));
});

run("report stores id", () => {
  global.sessionStorage = mockStorage();
  assert.strictEqual(app.hasReport("ch101"), false);
  app.addReport("ch101");
  assert.strictEqual(app.hasReport("ch101"), true);
});

run("session.html keeps toast; report only on Attended", () => {
  const sessionHtml = fs.readFileSync(path.join(site, "session.html"), "utf8");
  assert.ok(sessionHtml.includes("data-toast"));
  assert.ok(!sessionHtml.includes("data-report"));
  assert.ok(sessionHtml.includes("Signed in with Crimson email"));
  const attendedHtml = fs.readFileSync(path.join(site, "attended.html"), "utf8");
  assert.ok(attendedHtml.includes("data-attended-list"));
  assert.ok(attendedHtml.includes("After a Session starts"));
});

run("schedule consent + free times + delete hooks exist", () => {
  const html = fs.readFileSync(path.join(site, "schedule.html"), "utf8");
  assert.ok(html.includes("CWID"));
  assert.ok(html.includes("data-schedule-free-day"));
  assert.ok(html.includes("data-schedule-delete"));
  assert.ok(html.includes("data-schedule-freebusy"));
});

run("sessions have display names", () => {
  assert.ok(data.sessions.every((s) => s.name && s.name.trim()));
  const html = app.cardHtml(app.findSessionById(data, "ch101"), new URLSearchParams());
  assert.ok(html.includes("Exam 2 Stoichiometry Review"));
  assert.ok(html.includes("CH 101"));
});

run("attended report only after RSVP + session start", () => {
  const html = fs.readFileSync(path.join(site, "attended.html"), "utf8");
  assert.ok(html.includes('data-page="attended"'));
  assert.ok(html.includes("data-attended-list"));
  global.sessionStorage = mockStorage();
  const ch = app.findSessionById(data, "ch101");
  const py105 = app.findSessionById(data, "py105");
  assert.strictEqual(app.canReportSession(ch, data), false);
  app.addRsvp("ch101");
  assert.strictEqual(app.isSessionStarted(ch, data.now), true);
  assert.strictEqual(app.canReportSession(ch, data), true);
  const startedRow = app.attendedRowHtml(ch, data);
  assert.ok(startedRow.includes("CH 101"));
  assert.ok(startedRow.includes("Exam 2 Stoichiometry Review"));
  assert.ok(startedRow.includes('data-attended-report="ch101"'));
  assert.ok(startedRow.includes("Attended"));
  assert.ok(startedRow.includes("Last updated"));

  app.addRsvp("py211");
  assert.strictEqual(
    app.rsvpStatusLabel(app.findSessionById(data, "py211"), data),
    "In progress"
  );
  assert.strictEqual(app.canReportSession(app.findSessionById(data, "py211"), data), true);

  app.addRsvp("py105");
  assert.strictEqual(app.isSessionStarted(py105, data.now), false);
  assert.strictEqual(app.canReportSession(py105, data), false);
  const pendingRow = app.attendedRowHtml(py105, data);
  assert.ok(pendingRow.includes(app.REPORT_AFTER_START));
  assert.ok(!pendingRow.includes("data-attended-report"));
});

run("schedule conflicts are busy overlaps, not every non-match", () => {
  assert.ok(data.classes.includes("CH 101"));
  const view = app.scheduleView(data, "after Wed 8:00 PM", true);
  assert.ok(view.sessions.every((s) => data.classes.includes(s.course)));
  assert.ok(view.sessions.some((s) => s.id === "py211"));
  assert.ok(view.clashes.some((s) => s.id === "math126"));
  assert.ok(!view.clashes.some((s) => s.id === "py105"));
  const clashCard = app.cardHtml(
    view.clashes.find((s) => s.id === "math126"),
    new URLSearchParams(),
    null,
    null,
    { clash: true }
  );
  assert.ok(clashCard.includes(app.SCHEDULE_CLASH_LINE));
  assert.ok(!clashCard.includes("data-card-report"));
  assert.ok(!clashCard.includes(">Report<"));
});

run("search cards do not include report", () => {
  const card = app.cardHtml(app.findSessionById(data, "py105"), new URLSearchParams());
  assert.ok(!card.includes("data-card-report"));
  assert.ok(!card.includes(">Report<"));
});

console.log("\nAll guardrail checks passed.");
