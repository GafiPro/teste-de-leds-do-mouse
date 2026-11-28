# USB / HID notes

## Read-only discovery in 0.1.2

GafiGlow uses node-hid's enumeration API to list HID interfaces. The public fields we retain are VID, PID, manufacturer, product, release, interface, usage page and usage. A boolean indicates whether a serial string exists; the serial string itself and the raw HID path are discarded.

The Windows PnP adapter separately calls `Get-PnpDevice -PresentOnly` through a fixed PowerShell command. It reduces each instance ID to VID, PID and optional interface number. The full PnP instance ID is never returned to the renderer or written to the report.

## Why enumeration is not RGB control

A standard HID interface can support input, output and feature reports, but the meaning and layout of reports are device-specific. A HID descriptor must be parsed before constructing reports. A generic mouse collection does not imply the device has an RGB control usage.

The Microsoft [HID API documentation](https://learn.microsoft.com/en-us/windows-hardware/drivers/hid/hid-api) distinguishes device discovery, data movement and report interpretation. It lists APIs such as `HidD_GetAttributes`, `HidD_GetPreparsedData`, `HidD_SetFeature` and `HidD_SetOutputReport`. GafiGlow currently uses discovery only.

## Known 1EA7 receiver protocol hint

The 0.1.2 diagnostic report showed 1EA7:0066 and 1EA7:0064, each with a vendor-defined 0xFFB5:0x0001 collection and 8-byte Input/Output report lengths. Public HID descriptor data for 1EA7:0064 identifies Report ID 0xB5 with seven data bytes. Public implementations for the 1EA7:0064/0066 family use this collection for a mouse status/battery protocol; the available implementation documents status polling and a status heartbeat, not RGB commands.

GafiGlow 0.1.3 adds a protocol hint for this exact VID/PID/Usage combination. It is an informational label only. It does not construct or send the status request, and it does not enable any lighting writes. The related-device evidence must not be mistaken for proof of the exact Mars Gaming firmware protocol.

References:
- HIDAPI discussion showing the 1EA7:0064 report descriptor: https://github.com/libusb/hidapi/discussions/593
- Battery Hub implementation and receiver-family note: https://github.com/battery-hub/battery-hub/blob/main/src/main/hid/drivers/table.js

## node-hid

Reference: https://github.com/node-hid/node-hid

The node-hid library supports Windows HID enumeration. Its `devicesAsync()` method returns device descriptors for interfaces visible to the HID subsystem. The documentation notes that enumeration is relatively costly, so GafiGlow scans on demand rather than polling continuously.

GafiGlow 0.1.0 does not open a HID handle and does not send input, output or feature reports.

## USBPcap / Wireshark

Reference: https://wiki.wireshark.org/CaptureSetup/USB

USBPcap can capture USB traffic on Windows for analysis in Wireshark. This is not integrated into GafiGlow 0.1.0 and should not be installed automatically. A capture should be made only when necessary and with the user aware that capturing USB traffic can affect device behaviour on some systems.

## Future protocol support requirements

Before enabling an RGB controller:
- Identify the exact receiver/device VID/PID and interface.
- Establish the report ID and exact report structure from documentation or repeatable captures.
- Distinguish ordinary mouse traffic from vendor-specific control traffic.
- Confirm that a candidate command is documented or has a trustworthy, model-specific reverse-engineering source.
- Test with a safe, reversible setting and a clear recovery path.
- Keep unsupported features disabled and show the evidence used for support.

Unknown bytes, guessed report lengths and copied commands for unrelated models are not acceptable.


## Windows HID capability inspection in 0.1.2

On Windows, GafiGlow runs scripts/inspect-hid-capabilities.ps1. The script uses SetupAPI to enumerate present HID interfaces, opens each with read access, obtains the collection's preparsed data with HidD_GetPreparsedData, and asks HidP_GetCaps for its HIDP_CAPS structure.

The report records the top-level Usage Page and Usage, Input/Output/Feature report byte lengths, counts of Input/Output/Feature button/value capability entries, VID/PID, product string where available, and interface number where available.

The raw device path and serial numbers are never exported. No Input, Output or Feature reports are sent. The script does not read or write arbitrary report payloads, change firmware, or alter device settings.

A non-zero Output or Feature report length only means that the HID collection defines that report type. It does not identify the report's purpose and does not prove LED control. Vendor-defined pages such as 0xFFB5 and 0xFFBC remain semantically unknown until documentation or a trusted implementation explains them.

The script is bundled unpacked by electron-builder so PowerShell can execute it from the installed application. It runs only when a device scan is requested and is skipped on non-Windows platforms.
