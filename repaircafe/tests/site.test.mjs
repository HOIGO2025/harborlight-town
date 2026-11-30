// Smoke tests for the Harborlight Repair Café agentified site.
// Run: node --test "tests/*.test.mjs"
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import test from "node:test";
import { ActionRegistry } from "../runtime/actions.js";
import { StubDocument } from "./stub_document.mjs";
import { StubOption } from "./stub_option.mjs";

const BASE = "http://localhost:8081/";
globalThis.document = StubDocument.fromHtml(
  await readFile(new URL("../index.html", import.meta.url), "utf8"),
  BASE,
);
globalThis.Option = StubOption;

const { App, upcomingSessions } = await import("../script.js");
const { registerActions } = await import("../site-actions.js");
const scope = { base: "http://localhost:8081", network: "repaircafe" };

test("registers exactly the four site actions", async () => {
  const registry = new ActionRegistry();
  await registerActions({ register: registry.register.bind(registry, scope) });
  const names = registry.catalog(scope).map((entry) => entry.name).sort();
  assert.deepEqual(names, ["book_repair_slot", "get_cafe_state", "get_service", "search_services"]);
});

test("state exposes cafe facts, services and sessions", () => {
  const state = App.page.getState();
  assert.equal(state.cafe.name, "Harborlight Repair Café");
  assert.ok(state.services.length >= 6);
  assert.ok(state.sessions.length >= 1);
  assert.ok(Array.isArray(state.canDo) && Array.isArray(state.cannotDo));
});

test("search and get refuse bad input", () => {
  assert.equal(App.page.searchServices({ query: "kettle" }).ok, true);
  assert.equal(App.page.searchServices({}).ok, false);
  assert.equal(App.page.getService({ id: "nope" }).ok, false);
  assert.equal(App.page.getService({ id: "bikes" }).ok, true);
});

test("booking refuses missing name, bad email, bad session and stale version", () => {
  const sessionDate = upcomingSessions()[0].date;
  const base = { serviceId: "bikes", ownerName: "Sam", email: "sam@example.com", sessionDate, expectedVersion: App.page.version };
  assert.equal(App.page.book({ ...base, ownerName: "" }).ok, false);
  assert.equal(App.page.book({ ...base, email: "nope" }).ok, false);
  assert.equal(App.page.book({ ...base, sessionDate: "1999-01-01" }).ok, false);
  assert.equal(App.page.book({ ...base, expectedVersion: 9999 }).ok, false);
  assert.equal(App.page.bookings.length, 0);
});

test("a valid booking succeeds and bumps the version", () => {
  const sessionDate = upcomingSessions()[0].date;
  const before = App.page.version;
  const result = App.page.book({ serviceId: "bikes", ownerName: "Sam Lee", email: "sam@example.com", sessionDate, expectedVersion: before });
  assert.equal(result.ok, true, JSON.stringify(result));
  assert.match(result.reference, /^RC-DEMO-/);
  assert.equal(App.page.version, before + 1);
});

test("the dialog words exist for the irreversible action", async () => {
  const { AssistantMount } = await import("../site.js");
  assert.ok(AssistantMount.DIALOGS.book_repair_slot);
  const details = AssistantMount.reviewDetails("book_repair_slot", {
    serviceId: "textiles",
    ownerName: "Grace",
    email: "grace@example.com",
    sessionDate: upcomingSessions()[0].date,
    expectedVersion: App.page.version,
  });
  assert.equal(details.Service, "Sewing & textile mending");
  assert.ok(details.Session);
});
