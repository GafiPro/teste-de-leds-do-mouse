"use strict";

const { app, BrowserWindow, ipcMain, dialog } = require("electron");
const fs = require("node:fs/promises");
const path = require("node:path");
const os = require("node:os");
const { randomUUID } = require("node:crypto");
const { enumerateHidDevices, inspectWindowsHidCapabilities } = require("./src/hid/adapter.cjs");
const { summarizeHidCapabilities, getKnownProtocolHint } = require("./src/hid/capabilities.cjs");
const { enumerateWindowsPnpDevices } = require("./src/usb/windows-pnp.cjs");
const { DEFAULT_PROFILES, normalizeProfile, isValidProfile } = require("./src/profiles/profile-utils.cjs");

const APP_ID = "com.gafipro.gafiglow";
let mainWindow = null;
let handlersRegistered = false;
app.setAppUserModelId(APP_ID);

function profilesFile() {
  return path.join(app.getPath("userData"), "profiles.json");
}

async function readProfiles() {
  try {
    const parsed = JSON.parse(await fs.readFile(profilesFile(), "utf8"));
    return Array.isArray(parsed) ? parsed.filter(isValidProfile) : DEFAULT_PROFILES;
  } catch (error) {
    if (error.code !== "ENOENT") console.error("Could not read profiles:", error);
    return DEFAULT_PROFILES;
  }
}

async function writeProfiles(profiles) {
  await fs.mkdir(path.dirname(profilesFile()), { recursive: true });
  await fs.writeFile(profilesFile(), JSON.stringify(profiles, null, 2), "utf8");
}

async function scanDevices() {
  const [hid, pnp, rawHidCapabilities] = await Promise.all([
    enumerateHidDevices(),
    enumerateWindowsPnpDevices(),
    inspectWindowsHidCapabilities()
  ]);
  const rawInterfaces = Array.isArray(rawHidCapabilities?.interfaces) ? rawHidCapabilities.interfaces : [];
  const hidCapabilities = {
    ...rawHidCapabilities,
    interfaces: rawInterfaces.map((item) => ({ ...item, protocolHint: getKnownProtocolHint(item) })),
    summary: summarizeHidCapabilities(rawHidCapabilities)
  };
  return { scannedAt: new Date().toISOString(), mode: "read-only", hid, pnp, hidCapabilities };
}

function registerIpcHandlers() {
  if (handlersRegistered) return;
  handlersRegistered = true;

  ipcMain.handle("app:get-state", async () => ({
    version: app.getVersion(),
    platform: process.platform,
    profiles: await readProfiles()
  }));
  ipcMain.handle("devices:scan", scanDevices);

  ipcMain.handle("profiles:save", async (_event, input) => {
    const profile = normalizeProfile(input, randomUUID);
    if (!profile) return { ok: false, error: "Perfil inválido. Confirma o nome e a cor HEX." };
    const profiles = await readProfiles();
    const index = profiles.findIndex((item) => item.id === profile.id);
    if (index >= 0) profiles[index] = profile;
    else profiles.unshift(profile);
    await writeProfiles(profiles);
    return { ok: true, profiles };
  });

  ipcMain.handle("profiles:delete", async (_event, id) => {
    if (typeof id !== "string" || id.length > 80) return { ok: false, error: "ID de perfil inválido." };
    const profiles = (await readProfiles()).filter((item) => item.id !== id);
    await writeProfiles(profiles);
    return { ok: true, profiles };
  });

  ipcMain.handle("profiles:export", async () => {
    const result = await dialog.showSaveDialog(mainWindow, {
      title: "Exportar perfis GafiGlow",
      defaultPath: "gafiglow-profiles.json",
      filters: [{ name: "JSON", extensions: ["json"] }]
    });
    if (result.canceled || !result.filePath) return { canceled: true };
    await fs.writeFile(result.filePath, JSON.stringify(await readProfiles(), null, 2), "utf8");
    return { ok: true };
  });

  ipcMain.handle("profiles:import", async () => {
    const result = await dialog.showOpenDialog(mainWindow, {
      title: "Importar perfis GafiGlow",
      properties: ["openFile"],
      filters: [{ name: "JSON", extensions: ["json"] }]
    });
    if (result.canceled || !result.filePaths[0]) return { canceled: true };
    try {
      const parsed = JSON.parse(await fs.readFile(result.filePaths[0], "utf8"));
      if (!Array.isArray(parsed) || parsed.length > 100) return { ok: false, error: "O ficheiro deve conter uma lista com até 100 perfis." };
      const imported = parsed.map((item) => normalizeProfile(item, randomUUID)).filter(Boolean);
      if (!imported.length) return { ok: false, error: "Não foram encontrados perfis válidos." };
      const byId = new Map((await readProfiles()).map((item) => [item.id, item]));
      for (const profile of imported) byId.set(profile.id, profile);
      const profiles = [...byId.values()].slice(0, 100);
      await writeProfiles(profiles);
      return { ok: true, profiles, imported: imported.length };
    } catch (error) {
      return { ok: false, error: `Não foi possível importar: ${error.message}` };
    }
  });

  ipcMain.handle("diagnostics:export", async () => {
    const result = await dialog.showSaveDialog(mainWindow, {
      title: "Exportar diagnóstico GafiGlow",
      defaultPath: "gafiglow-diagnostics.json",
      filters: [{ name: "JSON", extensions: ["json"] }]
    });
    if (result.canceled || !result.filePath) return { canceled: true };
    const report = {
      app: { name: "GafiGlow", version: app.getVersion() },
      generatedAt: new Date().toISOString(),
      operatingSystem: { platform: process.platform, release: os.release(), architecture: process.arch },
      privacy: { serialNumbers: "omitted", rawHidPaths: "omitted", pnpInstanceIds: "omitted" },
      devices: await scanDevices()
    };
    await fs.writeFile(result.filePath, JSON.stringify(report, null, 2), "utf8");
    return { ok: true };
  });
}

function createWindow() {
  mainWindow = new BrowserWindow({
    width: 1240, height: 820, minWidth: 980, minHeight: 680,
    backgroundColor: "#0b1020", show: false, autoHideMenuBar: true,
    ...(process.platform === "win32" ? { icon: path.join(__dirname, "assets", "logo", "gafiglow-icon.ico") } : {}),
    webPreferences: {
      preload: path.join(__dirname, "preload.cjs"),
      contextIsolation: true, nodeIntegration: false, sandbox: true
    }
  });
  mainWindow.loadFile(path.join(__dirname, "renderer", "index.html"));
  mainWindow.once("ready-to-show", () => mainWindow.show());
  mainWindow.webContents.setWindowOpenHandler(() => ({ action: "deny" }));
  mainWindow.on("closed", () => { mainWindow = null; });
}

app.whenReady().then(() => {
  registerIpcHandlers();
  createWindow();
  app.on("activate", () => { if (BrowserWindow.getAllWindows().length === 0) createWindow(); });
});
app.on("window-all-closed", () => { if (process.platform !== "darwin") app.quit(); });
