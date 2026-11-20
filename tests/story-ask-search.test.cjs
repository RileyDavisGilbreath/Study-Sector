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

run("ask bar exists on search.html", () => {
  const html = fs.readFileSync(path.join(site, "search.html"), "utf8");
  assert.ok(html.includes("data-ask-input"));
  assert.ok(html.includes("Ask Study Sector"));
});

run("ask: chemistry before Thursday keeps CH 101", () => {
  const view = app.searchView(data, {
    ask: "chemistry before Thursday 6:00 PM",
  });
  assert.strictEqual(view.heading, "chemistry before Thursday 6:00 PM");
  assert.ok(view.sessions.some((s) => s.course === "CH 101"));
  assert.ok(
    view.sessions.every(
      (s) => String(s.course).toUpperCase().indexOf("CH") === 0
    )
  );
});

run("ask: after Wed 8:00 PM keeps PY 211", () => {
  const view = app.searchView(data, { ask: "after Wed 8:00 PM" });
  assert.ok(view.sessions.some((s) => s.course === "PY 211"));
  assert.ok(!view.sessions.some((s) => s.course === "CH 101"));
});

run("ask param survives filterQueryString", () => {
  const qs = app.filterQueryString(
    new URLSearchParams("ask=before+Thu+6%3A00+PM&view=all")
  );
  assert.ok(qs.includes("ask="));
  assert.ok(qs.includes("view=all"));
});

console.log("\nAll ask-search checks passed.");
