# GafiGlow

<p align="center"><img src="assets/logo/gafiglow-horizontal.svg" alt="GafiGlow" width="380"></p>
<p align="center">Advanced RGB Device Controller · Windows desktop</p>

GafiGlow is a desktop utility for discovering USB/HID peripherals, inspecting their reported capabilities, exporting privacy-conscious diagnostics and managing local lighting profiles. Hardware lighting control is capability-gated: no undocumented command is sent to a device.

## Current development status

**Version:** 0.1.3 · **Stage:** initial development

The first version provides:
- Read-only HID enumeration using [node-hid](https://github.com/node-hid/node-hid).
- Windows Plug and Play metadata collection using the built-in PowerShell PnP cmdlet.
- A Gafi-family dark desktop interface inspired by GafiSpeak and GafiPresence.
- Local colour previews and profile management.
- JSON diagnostics and profile import/export.
- Vendor-defined HID collections are labelled separately and displayed in hexadecimal.
- Windows HIDP_GetCaps inspection reports Input/Output/Feature report lengths and capability counts in read-only mode.
- Evidence-based hint identifies the public 1EA7:0064/0066 0xFFB5 status/battery protocol; it is not treated as RGB control.
- No USB/HID Input, Output or Feature reports are sent.

The owner's first diagnostic scan found a composite 2.4 GHz HID receiver using VID:PID `1EA7:0066` and product string `2.4G Mouse`. This ID is also documented for a different keyboard/mouse combo, so it is **not yet confirmed as a unique Mars Gaming MCPWX identifier**. Custom RGB control is not confirmed and remains disabled.

## Hardware notes

The official [Mars Gaming MCPWX product page](https://marsgaming.eu/pt/combos/mcpwx) advertises rainbow breathing keyboard backlighting and RGB mouse lighting. The owner confirms that his MCPWXW pack includes two physical USB adapters, with the second stored inside the mouse. He has verified that one adapter alone can connect both keyboard and mouse; the first scan shows one composite `1EA7:0066` device with both sets of HID collections. The 0.1.2 scan now sees both 1EA7:0066 (keyboard + mouse) and 1EA7:0064 (mouse-style) at once; a one-at-a-time scan is still needed to map each physical adapter. Public implementations associate 0xFFB5 with status/battery, not RGB. See [hardware research](docs/HARDWARE-RESEARCH.md).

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


### New in 0.1.3

GafiGlow now labels the known 1EA7:0064/0066 0xFFB5 status/battery collection using public protocol evidence. This does not enable RGB commands or send any HID report.

### New in 0.1.2

The Windows diagnostic scan additionally reads HID collection capability metadata through HidD_GetPreparsedData and HidP_GetCaps. It displays Input, Output and Feature report byte lengths and their capability counts, including for vendor-defined usages 0xFFB5 and 0xFFBC. This is read-only metadata; it does not send any HID report and does not prove RGB control.
