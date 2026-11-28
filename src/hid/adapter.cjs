"use strict";

const { execFile } = require("node:child_process");
const { promisify } = require("node:util");
const path = require("node:path");
const { toPublicHidDevice } = require("../devices/classify.cjs");

const execFileAsync = promisify(execFile);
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

async function inspectWindowsHidCapabilities() {
  if (process.platform !== "win32") {
    return {
      available: false,
      interfaces: [],
      note: "A inspeção HidP_GetCaps está disponível apenas no Windows.",
      readOnly: true,
      reportsSent: false
    };
  }

  const appRoot = path.resolve(__dirname, "..", "..");
  const scriptRoot = appRoot.endsWith(".asar") ? appRoot + ".unpacked" : appRoot;
  const scriptPath = path.join(scriptRoot, "scripts", "inspect-hid-capabilities.ps1");

  try {
    const result = await execFileAsync("powershell.exe", [
      "-NoLogo", "-NoProfile", "-NonInteractive",
      "-ExecutionPolicy", "Bypass", "-File", scriptPath
    ], {
      windowsHide: true,
      timeout: 30000,
      maxBuffer: 4 * 1024 * 1024,
      encoding: "utf8"
    });

    const report = JSON.parse(String(result.stdout || "").trim());
    if (report.readOnly !== true || report.reportsSent !== false || !Array.isArray(report.interfaces)) {
      throw new Error("O relatório HID não passou na validação de segurança.");
    }
    return report;
  } catch (error) {
    return {
      available: false,
      interfaces: [],
      readOnly: true,
      reportsSent: false,
      error: error.message || "Não foi possível consultar as capacidades HID do Windows."
    };
  }
}

module.exports = { enumerateHidDevices, inspectWindowsHidCapabilities };
