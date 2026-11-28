"use strict";

const { execFile } = require("node:child_process");
const os = require("node:os");

function runPowerShell(command) {
  return new Promise((resolve, reject) => {
    execFile("powershell.exe", ["-NoLogo", "-NoProfile", "-NonInteractive", "-Command", command],
      { windowsHide: true, timeout: 15000, maxBuffer: 2 * 1024 * 1024 },
      (error, stdout, stderr) => {
        if (error) reject(new Error(stderr?.trim() || error.message));
        else resolve(stdout.trim());
      });
  });
}

function extractPnpIds(instanceId) {
  const value = String(instanceId || "");
  const vid = value.match(/VID_([0-9A-F]{4})/i);
  const pid = value.match(/PID_([0-9A-F]{4})/i);
  const mi = value.match(/MI_([0-9A-F]{2})/i);
  return {
    vendorIdHex: vid ? `0x${vid[1].toUpperCase()}` : null,
    productIdHex: pid ? `0x${pid[1].toUpperCase()}` : null,
    interface: mi ? `MI_${mi[1].toUpperCase()}` : null
  };
}

async function enumerateWindowsPnpDevices() {
  if (os.platform() !== "win32") return { available: false, devices: [], note: "A recolha PnP complementar está disponível apenas no Windows." };
  const command = "Get-PnpDevice -PresentOnly | Where-Object { $_.InstanceId -match '^(USB|HID)\\\\' } | Select-Object Class,FriendlyName,Status,InstanceId | ConvertTo-Json -Compress";
  try {
    const output = await runPowerShell(command);
    if (!output) return { available: true, count: 0, devices: [] };
    const parsed = JSON.parse(output);
    const list = Array.isArray(parsed) ? parsed : [parsed];
    const devices = list.map((item, index) => ({
      id: `pnp-${index}`,
      source: "Windows PnP",
      class: String(item.Class || ""),
      name: String(item.FriendlyName || "Dispositivo sem nome"),
      status: String(item.Status || "Unknown"),
      ...extractPnpIds(item.InstanceId)
    }));
    return { available: true, count: devices.length, devices };
  } catch (error) {
    return { available: false, devices: [], error: error.message };
  }
}

module.exports = { enumerateWindowsPnpDevices, extractPnpIds };
