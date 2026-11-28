"use strict";

const test = require("node:test");
const assert = require("node:assert/strict");
const { isValidColor, isValidProfile, normalizeProfile } = require("../src/profiles/profile-utils.cjs");

test("accepts six-digit HEX colours only", () => {
  assert.equal(isValidColor("#8175F5"), true);
  assert.equal(isValidColor("8175F5"), false);
  assert.equal(isValidColor("#FFF"), false);
});

test("normalizes profiles without changing their meaning", () => {
  const profile = normalizeProfile({ name: "  Violet  ", color: "#8175f5" }, () => "test-id");
  assert.equal(profile.id, "test-id");
  assert.equal(profile.name, "Violet");
  assert.equal(profile.color, "#8175F5");
  assert.equal(profile.kind, "preview");
  assert.equal(isValidProfile(profile), true);
});

test("rejects invalid names and colours", () => {
  assert.equal(normalizeProfile({ name: "", color: "#8175F5" }), null);
  assert.equal(normalizeProfile({ name: "A".repeat(33), color: "#8175F5" }), null);
  assert.equal(normalizeProfile({ name: "Nope", color: "red" }), null);
});
