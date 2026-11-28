# USB / HID notes

## Discovery mode

GafiGlow uses node-hid enumeration to list HID collections. It retains VID, PID, manufacturer/product strings, release, interface number, Usage Page and Usage. It records only whether a serial string exists; the serial string and raw HID path are discarded.

On Windows, a separate PowerShell adapter calls Get-PnpDevice -PresentOnly and reduces each instance ID to VID, PID and optional interface number. Full PnP instance IDs are not returned to the renderer or exported.

## MCPWXW receiver observations

The official [Mars Gaming MCPWX page](https://marsgaming.eu/pt/combos/mcpwx) states that the keyboard and mouse use separate dedicated 2.4 GHz USB channels and lists two USB adapters in the box. The owner confirms that his pack contains two adapters. Removing the adapter that had been in use stopped the peripherals even while the other was connected, so the owner should keep both adapters plugged in; GafiGlow must not ask for isolated-adapter scans.

With both adapters connected, the 0.1.3 report found HID collections with VID/PIDs 1EA7:0066 and 1EA7:0064. The report does not reliably map each physical adapter to its retail role.

## Why an Output report does not mean RGB

A HID collection may define Input, Output and Feature reports, but report purpose and field layout are device-specific. A non-zero Output length only says that an Output report exists. It does not identify the command or prove LED control.

The owner's scan found:

- 1EA7:0064/0066, Usage Page 0xFFB5, Usage 0x0001: 8-byte Input and Output reports.
- 1EA7:0066, Usage Page 0xFFBC, Usage 0x0088: 2-byte Input report, no Output or Feature report.
- No Feature reports on the inspected vendor-defined collections.

Public BatteryHub compatibility notes associate the 1EA7:0064/0066 0xFFB5 collection with mouse status/battery for Fantech Raigor III and other generic "2.4G Mouse" receivers. The [HIDAPI descriptor discussion](https://github.com/libusb/hidapi/discussions/593) shows Report ID 0xB5 on the 1EA7:0064 interface. This is related-device evidence, not a verified Mars Gaming RGB protocol.

## Microsoft HID inspection

The Windows diagnostic script uses SetupAPI to enumerate present HID interfaces, opens them with read access, obtains preparsed data through HidD_GetPreparsedData, and calls HidP_GetCaps.

It records top-level Usage Page/Usage, Input/Output/Feature report lengths, relevant capability counts, VID/PID and available product/interface metadata. It does not export raw paths or serial numbers. It sends no Input, Output or Feature report.

Microsoft's [HID API documentation](https://learn.microsoft.com/en-us/windows-hardware/drivers/hid/hid-api) distinguishes enumeration, report transfer and report interpretation. The HIDP_CAPS structure describes report lengths and counts; those values are not a semantic description of a proprietary report.

## Requirements before enabling an RGB controller

Before adding any hardware write path:

- Identify the exact MCPWX/MCPWXW hardware revision and physical receiver.
- Find a model-specific command description or trustworthy capture.
- Establish report ID, exact byte layout, value ranges and checksum rules (if any).
- Distinguish mouse/keyboard input, status telemetry and lighting commands.
- Confirm that the proposed change is reversible and provide a recovery path.
- Keep unsupported devices and unverified commands disabled.

Unknown bytes, guessed report lengths and commands copied from unrelated models are not acceptable.

## USB-C / wired mode

The product page lists USB-C and cables, but that alone does not establish that the USB-C connection exposes a data-mode HID interface rather than charging only. Do not assume a wired control channel exists until the manual or a read-only device enumeration confirms it.
