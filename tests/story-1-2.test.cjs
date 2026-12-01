"use strict";

const assert = require("assert");
const path = require("path");

const site = path.join(__dirname, "..", "site");
const app = require(path.join(site, "app.js"));

function loadSeed() {
  const vm = require("vm");
  const fs = require("fs");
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

run("CH 101 session detail — Official, facts, no maker", () => {
  const session = app.findSessionById(data, "ch101");
  const html = app.sessionDetailHtml(session);
  assert.ok(html.includes("CH 101"));
  assert.ok(html.includes("Official"));
  assert.ok(html.includes("Tue, Nov 17th, 5:00–8:00 PM"));
  assert.ok(html.includes("Lloyd 335"));
  assert.ok(html.includes("Stoichiometry and limiting reactant for exam 2."));
  assert.ok(!html.includes("Session maker"));
});

run("MATH 125 session detail — Student-run + maker", () => {
  const session = app.findSessionById(data, "math125");
  const html = app.sessionDetailHtml(session);
  assert.ok(html.includes("MATH 125"));
  assert.ok(html.includes("Student-run"));
  assert.ok(html.includes("Wed, Nov 18th, 7:00–8:30 PM"));
  assert.ok(html.includes("Gorgas 205"));
  assert.ok(html.includes("Related rates. Bring the homework set."));
  assert.ok(html.includes("Session maker alex@crimson.ua.edu"));
});

run("unknown id renders empty session body", () => {
  assert.strictEqual(app.findSessionById(data, "nope"), null);
  assert.strictEqual(app.sessionDetailHtml(null), "");
});

run("Back preserves filter params; cards carry id + filters", () => {
  const params = new URLSearchParams("q=CH&from=Tue%205:00%20PM");
  assert.strictEqual(app.backHref(params), "search.html?q=CH&from=Tue+5%3A00+PM");
  const href = app.sessionHref({ id: "ch101" }, params);
  assert.ok(href.startsWith("session.html?id=ch101&"));
  assert.ok(href.includes("q=CH"));
});

run("renderSession paints detail and Back; does not need writes", () => {
  const mount = { innerHTML: "" };
  const back = { href: "search.html", setAttribute(name, value) { this[name] = value; } };
  const fakeDoc = {
    querySelector(sel) {
      if (sel === "[data-session]") return mount;
      if (sel === "[data-back]") return back;
      return null;
    },
  };
  const prev = global.location;
  global.location = { search: "?id=ch101&q=CH" };
  try {
    app.renderSession(fakeDoc, data);
  } finally {
    global.location = prev;
  }
  assert.ok(mount.innerHTML.includes("CH 101"));
  assert.ok(mount.innerHTML.includes("Official"));
  assert.strictEqual(back.href, "search.html?q=CH");
});

console.log("\nAll story 1.2 checks passed.");
