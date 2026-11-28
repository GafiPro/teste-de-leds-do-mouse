"use strict";

const { contextBridge, ipcRenderer } = require("electron");

contextBridge.exposeInMainWorld("gafiglow", {
  getState: () => ipcRenderer.invoke("app:get-state"),
  scanDevices: () => ipcRenderer.invoke("devices:scan"),
  saveProfile: (profile) => ipcRenderer.invoke("profiles:save", profile),
  deleteProfile: (id) => ipcRenderer.invoke("profiles:delete", id),
  exportProfiles: () => ipcRenderer.invoke("profiles:export"),
  importProfiles: () => ipcRenderer.invoke("profiles:import"),
  exportDiagnostics: () => ipcRenderer.invoke("diagnostics:export")
});
