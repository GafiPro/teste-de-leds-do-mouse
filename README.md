# GafiGlow

**Advanced RGB Device Controller** — a Windows desktop utility for inspecting USB/HID peripherals and, where supported by verified device protocols, controlling their lighting.

> Hardware support is evidence-based. The Mars Gaming MCPWX mouse and keyboard are not assumed to accept custom lighting commands until their actual USB identities and protocol have been verified.

## Current status

The project is in its initial development stage. The first release focuses on safe, read-only HID discovery, local diagnostics, profile management and the desktop interface. RGB write support will only be enabled for a device after its protocol has been documented and tested.

## Development

Requirements: Windows 10/11 x64, Node.js 22.12+ and npm.

```powershell
npm install
npm start
```

Build a portable Windows executable:

```powershell
npm run build:win
```

## Safety

- Device enumeration is read-only.
- No undocumented HID/USB output or feature reports are sent.
- Serial numbers and raw device paths are excluded from exported reports by default.
- Preview colours and saved profile values are local UI data; they are not represented as hardware changes.

See [hardware research](docs/HARDWARE-RESEARCH.md), [USB/HID notes](docs/USB-HID.md), and [build instructions](docs/BUILD.md).

## License

MIT. See [LICENSE](LICENSE).
