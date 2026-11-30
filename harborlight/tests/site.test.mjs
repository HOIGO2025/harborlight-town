// Smoke tests for the Harborlight agentified site.
// Run: node --test "tests/*.test.mjs"
// They use the page code with the DOM stand-in and the real action registry; they do
// not call an LLM provider.
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import test from "node:test";
import { ActionRegistry } from "../runtime/actions.js";
import { StubDocument } from "./stub_document.mjs";
import { StubOption } from "./stub_option.mjs";

const BASE = "http://localhost:8080/";
globalThis.document = StubDocument.fromHtml(
  await readFile(new URL("../index.html", import.meta.url), "utf8"),
  BASE,
);
globalThis.Option = StubOption;

const { App } = await import("../script.js");
const { registerActions } = await import("../site-actions.js");
const scope = { base: "http://localhost:8080", network: "harborlight" };

/** The first open day (Tue–Sat) after today, as YYYY-MM-DD. */
function firstOpenDay() {
  const d = new Date();
  d.setHours(0, 0, 0, 0);
  for (let i = 0; i < 14; i += 1) {
    const day = d.getDay();
    if (day !== 0 && day !== 1) {
      const y = d.getFullYear();
      const m = String(d.getMonth() + 1).padStart(2, "0");
      const da = String(d.getDate()).padStart(2, "0");
      return `${y}-${m}-${da}`;
    }
    d.setDate(d.getDate() + 1);
  }
  throw new Error("no open day found");
}

/** A date offset from today, as YYYY-MM-DD. */
function offsetDay(delta) {
  const d = new Date();
  d.setHours(0, 0, 0, 0);
  d.setDate(d.getDate() + delta);
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, "0");
  const da = String(d.getDate()).padStart(2, "0");
  return `${y}-${m}-${da}`;
}

test("registers exactly the four site actions", async () => {
  const registry = new ActionRegistry();
  await registerActions({ register: registry.register.bind(registry, scope) });
  const names = registry.catalog(scope).map((entry) => entry.name).sort();
  assert.deepEqual(names, ["get_library_state", "get_tool", "reserve_tool", "search_tools"]);
});

test("state exposes real library facts and the catalogue", () => {
  const state = App.page.getState();
  assert.equal(state.library.name, "Harborlight Library of Things");
  assert.ok(state.tools.length >= 10, "catalogue has items");
  assert.equal(state.library.hours.length, 3);
  assert.ok(Array.isArray(state.canDo) && Array.isArray(state.cannotDo));
  assert.match(state.today.date, /^\d{4}-\d{2}-\d{2}$/);
});

test("search and get refuse bad input", () => {
  const hit = App.page.searchTools({ query: "drill" });
  assert.equal(hit.ok, true);
  assert.ok(hit.results.some((t) => t.id === "cordless-drill"));
  assert.equal(App.page.searchTools({}).ok, false);
  assert.equal(App.page.getTool({ id: "does-not-exist" }).ok, false);
  assert.equal(App.page.getTool({ id: "tent-4p" }).ok, true);
});

test("reservation refuses missing name, bad email, past day and stale version", () => {
  const pickup = firstOpenDay();
  const base = { toolId: "cordless-drill", memberName: "Ada", email: "ada@example.com", pickupDate: pickup, expectedVersion: App.page.version };

  assert.equal(App.page.reserve({ ...base, memberName: "" }).ok, false);
  assert.equal(App.page.reserve({ ...base, email: "not-an-email" }).ok, false);
  assert.equal(App.page.reserve({ ...base, pickupDate: offsetDay(-1) }).ok, false);
  assert.equal(App.page.reserve({ ...base, expectedVersion: 9999 }).ok, false);
  // A refusal changes nothing.
  assert.equal(App.page.isReserved("cordless-drill"), false);
});

test("a valid reservation succeeds, bumps the version and marks the item taken", () => {
  const pickup = firstOpenDay();
  const before = App.page.version;
  const result = App.page.reserve({
    toolId: "cordless-drill",
    memberName: "Ada Lovelace",
    email: "ada@example.com",
    pickupDate: pickup,
    expectedVersion: before,
  });
  assert.equal(result.ok, true, JSON.stringify(result));
  assert.match(result.reference, /^HL-DEMO-/);
  assert.equal(result.demo, true);
  assert.equal(App.page.version, before + 1);
  assert.equal(App.page.isReserved("cordless-drill"), true);
  assert.equal(App.page.getTool({ id: "cordless-drill" }).tool.available, false);
});

test("reserving the same item twice is refused with a reason", () => {
  const pickup = firstOpenDay();
  const again = App.page.reserve({
    toolId: "cordless-drill",
    memberName: "Ada Lovelace",
    email: "ada@example.com",
    pickupDate: pickup,
    expectedVersion: App.page.version,
  });
  assert.equal(again.ok, false);
  assert.match(again.reason, /already reserved/i);
});

test("the dialog words exist for the irreversible action", async () => {
  const { AssistantMount } = await import("../site.js");
  assert.ok(AssistantMount.DIALOGS.reserve_tool, "reserve_tool dialog exists");
  const details = AssistantMount.reviewDetails("reserve_tool", {
    toolId: "tent-4p",
    memberName: "Grace",
    email: "grace@example.com",
    pickupDate: firstOpenDay(),
    expectedVersion: App.page.version,
  });
  assert.equal(details.Item, "Four-person tent");
  assert.ok(details["Due back"]);
});
