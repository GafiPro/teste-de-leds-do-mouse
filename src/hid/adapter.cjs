"use strict";

const { toPublicHidDevice } = require("../devices/classify.cjs");
let hidLibrary = null;
let hidLoadError = null;

try {
  hidLibrary = require("node-hid");
} catch (error) {
  hidLoadError = error;
}

async function enumerateHidDevices() {
  if (!hidLibrary) {
    return { available: false, devices: [], error: hidLoadError?.message || "A biblioteca node-hid não está disponível." };
  }
  try {
    const raw = typeof hidLibrary.devicesAsync === "function"
      ? await hidLibrary.devicesAsync()
      : hidLibrary.devices();
    return { available: true, count: raw.length, devices: raw.map(toPublicHidDevice) };
  } catch (error) {
    return { available: false, devices: [], error: error.message };
  }
}

module.exports = { enumerateHidDevices };
