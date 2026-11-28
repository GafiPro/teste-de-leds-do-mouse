# GafiGlow

<p align="center"><img src="assets/logo/gafiglow-horizontal.svg" alt="GafiGlow" width="380"></p>
<p align="center">Advanced RGB Device Controller · Windows desktop</p>

GafiGlow is a desktop utility for discovering USB/HID peripherals, inspecting their reported capabilities, exporting privacy-conscious diagnostics and managing local lighting profiles. Hardware lighting control is capability-gated: no undocumented command is sent to a device.

## Current development status

**Version:** 0.1.1 · **Stage:** initial development

The first version provides:
- Read-only HID enumeration using [node-hid](https://github.com/node-hid/node-hid).
- Windows Plug and Play metadata collection using the built-in PowerShell PnP cmdlet.
- A Gafi-family dark desktop interface inspired by GafiSpeak and GafiPresence.
- Local colour previews and profile management.
- JSON diagnostics and profile import/export.
- Vendor-defined HID collections are labelled separately and displayed in hexadecimal.
- No USB/HID output or feature reports.

The owner's first diagnostic scan found a composite 2.4 GHz HID receiver using VID:PID `1EA7:0066` and product string `2.4G Mouse`. This ID is also documented for a different keyboard/mouse combo, so it is **not yet confirmed as a unique Mars Gaming MCPWX identifier**. Custom RGB control is not confirmed and remains disabled.

## Hardware notes

The official [Mars Gaming MCPWX product page](https://marsgaming.eu/pt/combos/mcpwx) advertises rainbow breathing keyboard backlighting and RGB mouse lighting. The current page lists two wireless adapters, while the manual contents list one receiver. The owner's first diagnostic scan showed one composite `1EA7:0066` receiver with both keyboard and mouse HID collections. See [hardware research](docs/HARDWARE-RESEARCH.md) for the discrepancy, evidence and next tests.

## Requirements

- Windows 10 or Windows 11, x64.
- Node.js 22.12 or newer.
- npm.
- No NVIDIA GPU or other dedicated graphics card is required.

## Run from source

```powershell
git clone https://github.com/GafiPro/teste-de-leds-do-mouse.git
cd teste-de-leds-do-mouse
npm install
npm start
```

## Build a portable Windows executable

```powershell
npm install
npm run build:win
```

The generated executable is written to `dist/`. The icon-generation script creates PNG and ICO versions from the source SVG before packaging.

## Diagnostic report

Open GafiGlow and choose **Diagnóstico → Exportar relatório**. The report includes HID and Windows PnP metadata, but omits full serial numbers and raw device paths by default.

A PowerShell-only report can also be generated on Windows:

```powershell
npm run diagnose:windows
```

The script writes `gafiglow-usb-report.json` in the current directory. Review it before sharing.

## Safety and privacy

- Device discovery is read-only.
- No undocumented HID/USB output or feature reports are sent.
- No firmware is modified.
- Full serial numbers and raw device paths are not exported by default.
- Local colour previews and saved profiles are not represented as hardware changes.
- No telemetry or remote account is required.

## Project documents

- [Hardware research](docs/HARDWARE-RESEARCH.md)
- [USB/HID design and safety](docs/USB-HID.md)
- [Architecture](docs/ARCHITECTURE.md)
- [Build instructions](docs/BUILD.md)
- [Troubleshooting](docs/TROUBLESHOOTING.md)

## Credits

GafiGlow is an independent GafiPro project. Mars Gaming and all product names remain the property of their respective owners. GafiGlow is not affiliated with or endorsed by Mars Gaming.

## License

MIT. See [LICENSE](LICENSE).
