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

function fakePublishRoot(honorChecked) {
  const errors = {
    title: { hidden: true, textContent: "" },
    name: { hidden: true, textContent: "" },
    when: { hidden: true, textContent: "" },
    where: { hidden: true, textContent: "" },
    honor: { hidden: true, textContent: "" },
  };
  const honor = { checked: honorChecked !== false };
  return {
    querySelector(sel) {
      if (sel === "[data-error-title]") return errors.title;
      if (sel === "[data-error-name]") return errors.name;
      if (sel === "[data-error-when]") return errors.when;
      if (sel === "[data-error-where]") return errors.where;
      if (sel === "[data-error-honor]") return errors.honor;
      if (sel === "[data-publish-honor]") return honor;
      return null;
    },
    _errors: errors,
    _honor: honor,
  };
}

const data = loadSeed();

run("composePublishWhen builds Nov 4th-style when string", () => {
  assert.strictEqual(
    app.composePublishWhen("2026-11-04", "4:00", "5:00", "PM"),
    "Wed, Nov 4th, 4:00–5:00 PM"
  );
  assert.strictEqual(app.composePublishWhen("2026-11-04", "4:00", "", "PM"), "");
  assert.ok(app.parseWhen("Wed, Nov 4th, 4:00–5:00 PM"));
  assert.ok(app.parseWhen("Nov 4th, 4:00–5:00 PM"));
});

run("validation blocks empty required fields", () => {
  const root = fakePublishRoot();
  assert.strictEqual(
    app.validatePublishForm(
      { course: "", date: "", start: "", end: "", ampm: "", when: "", where: "", topicOutline: "" },
      root
    ),
    false
  );
  assert.strictEqual(root._errors.title.textContent, "The session name is required.");
  assert.strictEqual(root._errors.name.textContent, "The class is required.");
  assert.strictEqual(root._errors.where.textContent, "The location is required.");
  assert.strictEqual(
    app.validatePublishForm(
      {
        name: "Exam review",
        course: "MIS 430",
        date: "2026-11-04",
        start: "4:00",
        end: "5:00",
        ampm: "PM",
        when: "Nov 4th, 4:00–5:00 PM",
        where: "Gorgas 101",
        topicOutline: "",
      },
      root
    ),
    true
  );
  const noHonor = fakePublishRoot(false);
  assert.strictEqual(
    app.validatePublishForm(
      {
        name: "Exam review",
        course: "MIS 430",
        date: "2026-11-04",
        start: "4:00",
        end: "5:00",
        ampm: "PM",
        when: "Nov 4th, 4:00–5:00 PM",
        where: "Gorgas 101",
        topicOutline: "",
      },
      noHonor
    ),
    false
  );
  assert.ok(noHonor._errors.honor.textContent.indexOf("honor code") !== -1);
});

run("append writes Student-run first; blank topic is empty string", () => {
  global.sessionStorage = mockStorage();
  const session = app.buildPublishedSession(
    {
      name: "Sprint review night",
      course: "MIS 430",
      when: "Fri 8:00–9:00 PM",
      where: "Gorgas 101",
      topicOutline: "",
    },
    data
  );
  assert.strictEqual(session.kind, "Student-run");
  assert.strictEqual(session.scheduleSample, false);
  assert.strictEqual(session.makerEmail, "jlee@crimson.ua.edu");
  assert.strictEqual(session.topicOutline, "");
  assert.strictEqual(session.format, undefined);
  assert.ok(session.id);
  app.appendPublishedSession(session);
  const list = app.getAppendedSessions();
  assert.strictEqual(list[0].course, "MIS 430");
  const view = app.searchView(data, {});
  assert.strictEqual(view.heading, "Recently made");
  assert.strictEqual(view.sessions[0].course, "MIS 430");
  assert.ok(app.classNames(data).includes("MIS 430"));
  const card = app.cardHtml(view.sessions[0], new URLSearchParams());
  assert.ok(card.includes("Student-run"));
  assert.ok(!card.includes('session-card__topic'));
});

run("Lloyd 335 unavailable when overlapping CH 101 time", () => {
  // 2026-11-03 is a Tuesday — same weekday as CH 101 Tue 5:00–8:00 PM
  const when = app.composePublishWhen("2026-11-03", "5:00", "8:00", "PM");
  const options = app.locationAvailability(data, when);
  const lloyd = options.find((o) => o.name === "Lloyd 335");
  const bidgood = options.find((o) => o.name === "Bidgood 150");
  assert.ok(lloyd && lloyd.available === false);
  assert.ok(bidgood && bidgood.available === true);
});

run("publish.html has date and start/end/location selects", () => {
  const html = fs.readFileSync(path.join(site, "publish.html"), "utf8");
  assert.ok(html.includes('type="date"'));
  assert.ok(html.includes("data-publish-date"));
  assert.ok(html.includes('id="publish-start"') && html.includes("<select id=\"publish-start\""));
  assert.ok(html.includes('id="publish-end"') && html.includes("<select id=\"publish-end\""));
  assert.ok(html.includes('data-publish-where'));
  assert.ok(html.includes("data-published-list"));
  assert.ok(html.includes("Your published sessions"));
  assert.ok(html.includes("Look right?"));
  assert.ok(html.includes("Publish session"));
  assert.ok(html.includes("data-publish-honor"));
  assert.ok(html.includes("honor code"));
});

run("my published list shows signup count; RSVP bumps it", () => {
  global.sessionStorage = mockStorage();
  assert.deepStrictEqual(app.myPublishedSessions(data), []);
  const session = app.buildPublishedSession(
    {
      name: "Exam review night",
      course: "MIS 430",
      when: "Nov 4th, 4:00–5:00 PM",
      where: "Gorgas 101",
      topicOutline: "Exam review",
    },
    data
  );
  app.appendPublishedSession(session);
  const mine = app.myPublishedSessions(data);
  assert.strictEqual(mine.length, 1);
  assert.strictEqual(mine[0].course, "MIS 430");
  assert.strictEqual(app.signupCount(session.id, data), 0);
  assert.strictEqual(app.formatSignupStat(0), "0 signed up");
  assert.strictEqual(app.signupCount("ch101", data), 14);
  app.addRsvp(session.id);
  assert.strictEqual(app.signupCount(session.id, data), 1);
  app.addRsvp("ch101");
  assert.strictEqual(app.signupCount("ch101", data), 15);
  const card = app.publishedStatCardHtml(session, data, new URLSearchParams());
  assert.ok(card.includes("1 signed up"));
  assert.ok(card.includes("MIS 430"));
});

console.log("\nAll story 3 publish checks passed.");
