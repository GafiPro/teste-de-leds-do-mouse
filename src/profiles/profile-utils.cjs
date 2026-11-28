"use strict";

const DEFAULT_PROFILES = [
  { id: "preset-cyan", name: "Cyan", color: "#35D9FF", kind: "preview", createdAt: "2026-11-28T00:00:00.000Z" },
  { id: "preset-violet", name: "Violet", color: "#8175F5", kind: "preview", createdAt: "2026-11-28T00:00:00.000Z" },
  { id: "preset-aurora", name: "Aurora", color: "#45D6A1", kind: "preview", createdAt: "2026-11-28T00:00:00.000Z" }
];

function isValidColor(value) {
  return typeof value === "string" && /^#[0-9A-F]{6}$/i.test(value);
}

function isValidProfile(value) {
  return Boolean(value && typeof value === "object" &&
    typeof value.id === "string" && value.id.length > 0 &&
    typeof value.name === "string" && value.name.trim().length > 0 &&
    value.name.length <= 32 && isValidColor(value.color));
}

function normalizeProfile(value, createId = () => `profile-${Date.now()}`) {
  if (!value || typeof value !== "object") return null;
  const name = typeof value.name === "string" ? value.name.trim() : "";
  const color = typeof value.color === "string" ? value.color.toUpperCase() : "";
  if (!name || name.length > 32 || !isValidColor(color)) return null;
  const id = typeof value.id === "string" && value.id.length > 0 && value.id.length <= 80
    ? value.id : createId();
  return { id, name, color, kind: "preview", createdAt: typeof value.createdAt === "string" ? value.createdAt : new Date().toISOString() };
}

module.exports = { DEFAULT_PROFILES, isValidColor, isValidProfile, normalizeProfile };
