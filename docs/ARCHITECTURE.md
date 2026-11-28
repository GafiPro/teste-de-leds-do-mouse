# Architecture

## Process separation

- **Electron main process** owns device enumeration, file access and native integrations.
- **Preload** exposes a small, explicit API through contextBridge.
- **Renderer** contains the interface and never imports Node.js or native modules.
- **HID adapter** performs read-only enumeration through node-hid.
- **Windows PnP adapter** queries Plug and Play metadata and strips raw instance IDs before returning.
- **Profile utilities** validate local colour-preview profiles independently of hardware capabilities.

## Security model

BrowserWindow uses `contextIsolation: true`, `nodeIntegration: false` and `sandbox: true`. The renderer communicates only through named IPC methods exposed by preload. It cannot open HID devices or send arbitrary reports.

No renderer-controlled text is passed to PowerShell. The PnP command is a fixed constant. Exported diagnostics intentionally omit raw device paths, complete PnP instance IDs and serial strings.

## Device model

Each HID interface is reported separately. A receiver can expose more than one interface, so entries must not be deduplicated solely by VID/PID. The model/role is inferred only from reported HID usage and name heuristics; the app does not label a device as MCPWX until the identifiers are confirmed.

## Capability states

Detection is not the same as support. Future capabilities must be separately marked as detected, identified, documented, partially supported or unsupported. The RGB page is a local preview only in this version.
