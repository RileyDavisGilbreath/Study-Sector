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
    _store: store,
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

run("now is Thu 7:00 PM; CH over, PY not", () => {
  assert.strictEqual(data.now, "Thu 7:00 PM");
  assert.strictEqual(app.isSessionOver(app.findSessionById(data, "ch101"), data.now), true);
  assert.strictEqual(app.isSessionOver(app.findSessionById(data, "py211"), data.now), false);
});

run("RSVP / cancel / no dupes; Attended vs You're going", () => {
  global.sessionStorage = mockStorage();
  assert.deepStrictEqual(app.getRsvpIds(), []);
  app.addRsvp("ch101");
  assert.deepStrictEqual(app.getRsvpIds(), ["ch101"]);
  assert.strictEqual(
    app.rsvpStatusLabel(app.findSessionById(data, "ch101"), data),
    "Attended"
  );
  assert.ok(app.rsvpControlsHtml(app.findSessionById(data, "ch101"), data).includes("Cancel RSVP"));
  assert.ok(app.rsvpControlsHtml(app.findSessionById(data, "ch101"), data).includes("Attended"));
  app.addRsvp("ch101");
  assert.deepStrictEqual(app.getRsvpIds(), ["ch101"]);
  app.addRsvp("py211");
  assert.deepStrictEqual(app.getRsvpIds(), ["py211", "ch101"]);
  assert.strictEqual(
    app.rsvpStatusLabel(app.findSessionById(data, "py211"), data),
    "In progress"
  );
  app.removeRsvp("ch101");
  assert.deepStrictEqual(app.getRsvpIds(), ["py211"]);
  assert.ok(app.rsvpControlsHtml(app.findSessionById(data, "ch101"), data).includes("RSVP"));
  assert.ok(!app.rsvpControlsHtml(null, data));
});

run("Search Attended list newest first with labels", () => {
  global.sessionStorage = mockStorage();
  app.addRsvp("ch101");
  app.addRsvp("py211");
  const view = app.searchView(data, {});
  assert.strictEqual(view.heading, "Attended");
  assert.deepStrictEqual(
    view.sessions.map((s) => s.id),
    ["py211", "ch101"]
  );
  const pyCard = app.cardHtml(view.sessions[0], new URLSearchParams(), app.rsvpStatusLabel(view.sessions[0], data));
  const chCard = app.cardHtml(view.sessions[1], new URLSearchParams(), app.rsvpStatusLabel(view.sessions[1], data));
  assert.ok(pyCard.includes("In progress"));
  assert.ok(chCard.includes("Attended"));
});

run("Attended + Format Overview keeps Attended label on CH 101", () => {
  global.sessionStorage = mockStorage();
  app.addRsvp("ch101");
  app.addRsvp("py211");
  const view = app.searchView(data, { format: "Overview" });
  assert.ok(view.sessions.every((s) => s.format === "Overview"));
  const ch = view.sessions.find((s) => s.id === "ch101");
  assert.ok(ch);
  assert.strictEqual(app.rsvpStatusLabel(ch, data), "Attended");
});

run("cancel all → Recently made, no status words", () => {
  global.sessionStorage = mockStorage();
  app.addRsvp("ch101");
  app.removeRsvp("ch101");
  const view = app.searchView(data, {});
  assert.strictEqual(view.heading, "Recently made");
  const card = app.cardHtml(view.sessions[0], new URLSearchParams(), app.rsvpStatusLabel(view.sessions[0], data));
  assert.ok(!card.includes("Attended"));
  assert.ok(!card.includes("You're going"));
  assert.ok(!card.includes("In progress"));
});

console.log("\nAll story 2 RSVP checks passed.");
