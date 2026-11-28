# GafiGlow

<p align="center"><img src="assets/logo/gafiglow-horizontal.svg" alt="GafiGlow" width="380"></p>
<p align="center">Advanced RGB Device Controller · Windows desktop</p>

GafiGlow is a desktop utility for discovering USB/HID peripherals, inspecting their reported capabilities, exporting privacy-conscious diagnostics and managing local lighting profiles. Hardware lighting control is capability-gated: no undocumented command is sent to a device.

## Current development status

**Version:** 0.1.0 · **Stage:** initial development

The first version provides:
- Read-only HID enumeration using [node-hid](https://github.com/node-hid/node-hid).
- Windows Plug and Play metadata collection using the built-in PowerShell PnP cmdlet.
- A Gafi-family dark desktop interface inspired by GafiSpeak and GafiPresence.
- Local colour previews and profile management.
- JSON diagnostics and profile import/export.
- No USB/HID output or feature reports.

The Mars Gaming MCPWX mouse and keyboard have not yet been identified on the owner's PC. Custom RGB control is **not confirmed** and remains disabled until exact USB identities and a documented protocol are available.

## Hardware notes

The official [Mars Gaming MCPWX product page](https://marsgaming.eu/en/combos/mcpwx) describes a white/black 3-in-1 combo. It specifies two dedicated 2.4 GHz USB adapters, a keyboard with rainbow breathing backlighting, and a wireless mouse with RGB lighting. This description does not establish that arbitrary colours can be selected by software.

See [hardware research](docs/HARDWARE-RESEARCH.md) for confirmed facts, unknowns and sources.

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
