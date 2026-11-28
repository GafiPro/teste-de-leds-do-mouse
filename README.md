# GafiGlow

<p align="center"><img src="assets/logo/gafiglow-horizontal.svg" alt="GafiGlow" width="380"></p>
<p align="center">Hardware & RGB research · Windows desktop</p>

GafiGlow is a desktop utility for discovering USB/HID peripherals, inspecting their reported capabilities, exporting privacy-conscious diagnostics and managing local lighting previews/profiles. Hardware lighting control is capability-gated: no undocumented command is sent to a device.

## Current development status

**Version:** 0.1.4 · **Stage:** hardware compatibility research

The application currently provides:

- Read-only HID enumeration using [node-hid](https://github.com/node-hid/node-hid).
- Windows Plug and Play metadata collection.
- A dark desktop interface inspired by GafiSpeak and GafiPresence.
- Local colour previews and profile management.
- JSON diagnostics and profile import/export.
- Windows HIDP_GetCaps inspection for Input/Output/Feature report lengths and capability counts.
- An evidence-based hint for the public 1EA7:0064/0066 0xFFB5 status/battery collection.
- No HID Input, Output or Feature reports are sent.

## Current MCPWXW findings

The official [Mars Gaming MCPWX product page](https://marsgaming.eu/pt/combos/mcpwx) describes a rainbow-breathing FRGB keyboard and an RGB mouse. It says each peripheral uses its own dedicated 2.4 GHz USB channel and lists two USB adapters in the box. The manual documents Fn + Insert for the keyboard lighting/brightness control and switching the lighting off; it does not document selecting a custom static colour or using PC lighting software.

The owner confirms two physical adapters and has observed that removing the previously used adapter stops the peripherals even while the other is connected. **Keep both adapters connected; do not perform one-adapter-at-a-time scans.**

With both adapters present, GafiGlow 0.1.3 detected 1EA7:0066 and 1EA7:0064. The 0xFFB5 vendor collection has Output reports, but public implementations associate it with generic mouse status/battery, not RGB. The 0xFFBC collection exposes Input only in the current report. No model-specific RGB command has been found, so hardware writes remain disabled.

**Important:** changing the colour in GafiGlow currently changes only the preview on screen. It does not alter the keyboard or mouse.

See [hardware research](docs/HARDWARE-RESEARCH.md) and [USB/HID safety notes](docs/USB-HID.md).

## Requirements

- Windows 10 or Windows 11, x64.
- Node.js 22.12 or newer.
- npm.
- No NVIDIA GPU or dedicated graphics card is required.

## Run from source

    git clone https://github.com/GafiPro/teste-de-leds-do-mouse.git
    cd teste-de-leds-do-mouse
    npm install
    npm start

## Build a portable Windows executable

    npm install
    npm run build:win

The generated executable is written to dist/.

## Diagnostic report

Open GafiGlow and choose **Diagnóstico → Exportar relatório JSON**. The report includes HID and Windows PnP metadata, but omits full serial numbers and raw device paths by default.

A PowerShell-only report can also be generated on Windows:

    npm run diagnose:windows

Review the report before sharing it.

## Safety and privacy

- Device discovery and capability inspection are read-only.
- No undocumented HID/USB Output or Feature reports are sent.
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

MIT. See LICENSE.
