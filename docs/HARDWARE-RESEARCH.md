# Hardware research — Mars Gaming MCPWXW

**Last checked:** 28 November 2026  
**Target:** white variant MCPWXW of the Mars Gaming MCPWX 3-in-1 combo.

This document distinguishes manufacturer-published facts, observations from the owner's computer and evidence from related generic receivers. A match on VID/PID alone does not identify a retail model or prove that two firmware revisions share a protocol.

## 1. What Mars Gaming publishes

The [official MCPWX product page](https://marsgaming.eu/pt/combos/mcpwx) describes:

- A full-size keyboard with **FRGB** lighting and a **rainbow breathing** effect.
- A separate wireless RGB mouse with its own 2.4 GHz USB receiver.
- **DualPro Link 2.4GPRO**: the page says each peripheral uses its own dedicated USB channel.
- Two wireless USB adapters included in the box.
- Mouse DPI settings of 800 / 1600 / 3200.

The [MCPWX manual](https://media.ldlc.com/bo/file/fiches/pdf/manuel/mars_gaming/MCPWX_MANUAL.pdf) shows the keyboard lighting shortcut **Fn + Insert**: one press controls the lighting/brightness and a second press switches the lighting off. It does not document a custom static-colour picker or a PC lighting utility. The manual also shows the mouse's physical power switch; it does not document a software colour command.

**Manufacturer evidence does not establish that the keyboard or mouse supports user-selected colours through Windows software.** "FRGB" and "RGB" describe the lighting, not a software protocol.

## 2. Physical adapters and the owner's instructions

The owner confirms that the MCPWXW box contains **two physical USB adapters**. This matches the official product page, which says the keyboard and mouse have their own dedicated USB channels.

The owner also tested removing the adapter that had been in use: the peripherals stopped responding even though the other adapter remained connected. Therefore:

- **Keep both USB adapters connected.**
- Do not ask the owner to unplug either adapter for isolated scans.
- Do not assume either adapter is a spare or interchangeable with the other.

The latest scan was collected with both adapters connected. It detected both 1EA7:0066 and 1EA7:0064. The report does not include physical USB port topology or a reliable mapping from each physical adapter to its retail role. It is not safe to infer that mapping from the VID/PID alone.

## 3. Owner's GafiGlow 0.1.3 report — 28 November 2026

Windows 10 x64, build 10.0.19045. The report contains 9 HID collections and 22 Windows PnP entries.

### HID collections

| VID:PID | Collections in the report | Notes |
| --- | --- | --- |
| 1EA7:0066 | Keyboard, mouse, system control, consumer control, 0xFFB5:0001, 0xFFBC:0088 | The report exposes six logical HID collections for this ID. |
| 1EA7:0064 | Mouse, 0xFFB5:0001 | The report exposes two logical HID collections for this ID. |
| 058F:6364 | Vendor-defined HID + mass-storage device | Windows calls this "Mass Storage Device"; no evidence links it to the MCPWXW. Treat it as unrelated. |

The 1EA7:0066 keyboard and mouse entries are logical HID collections reported by Windows. They do not prove that the two physical USB adapters are one device.

### HID capabilities

The read-only HidP_GetCaps scan found 9 interfaces:

- 6 interfaces could be opened and inspected.
- 4 of the inspected interfaces are vendor-defined.
- Exactly 2 vendor-defined interfaces advertise Output reports; both are 1EA7:0064/0066 0xFFB5:0001 collections.
- Each 0xFFB5:0001 collection has 8-byte Input and 8-byte Output report lengths, and no Feature report.
- 0xFFBC:0088 on 1EA7:0066 has a 2-byte Input report and no Output or Feature report.
- Three interfaces could not be opened for read access (Win32 error 5). This is an access limitation, not evidence that the hardware is faulty.

The report explicitly says readOnly=true and reportsSent=false.

## 4. What the vendor-defined pages mean (and do not mean)

### 1EA7:0064/0066, Usage Page 0xFFB5, Usage 0x0001

A public HID descriptor for 1EA7:0064 shows Report ID 0xB5 and seven data bytes in each direction (8 bytes including the report ID).

The open-source [BatteryHub project](https://github.com/krisgfx9/Wireless-Device-Battery-Monitor) lists Fantech Raigor III and other generic "2.4G Mouse" devices using 1EA7:0066 / 1EA7:0064, and describes this collection as a mouse status/battery protocol. The [HIDAPI discussion](https://github.com/libusb/hidapi/discussions/593) independently shows the 1EA7:0064 descriptor.

This is strong evidence that the 0xFFB5 Output report is **not an RGB command channel**. It is related-device evidence, not proof that every Mars Gaming firmware revision is identical. No public RGB command for this collection was found.

### 1EA7:0066, Usage Page 0xFFBC, Usage 0x0088

The owner's report exposes only a 2-byte Input report for this collection. It has no Output or Feature report in the current capability scan. Its meaning remains unknown, and it is not a supported lighting-control candidate.

## 5. Current RGB support assessment

| Capability | Evidence-based status |
| --- | --- |
| MCPWXW keyboard has lighting | Confirmed by the manufacturer. |
| Keyboard effect is rainbow breathing / FRGB | Confirmed by the manufacturer. |
| Keyboard physical lighting shortcut | Manual documents Fn + Insert for lighting/brightness and off. |
| User-selected static keyboard colour through software | Not documented; not confirmed. |
| MCPWXW mouse has RGB lighting | Confirmed by the manufacturer. |
| User-selected mouse colour through software | Not documented; not confirmed. |
| 0xFFB5 is an RGB channel | No; public related-device implementations use it for status/battery, and no RGB command is documented. |
| 0xFFBC is an RGB channel | Unknown; the scan shows Input only. |
| A model-specific RGB command over either receiver | Not established. |

This does **not** prove that software control is physically impossible. It means no trustworthy, model-specific protocol or vendor utility has been found in the evidence reviewed so far. GafiGlow must not present a colour preview as a real hardware change.

## 6. Next evidence that could change the conclusion

The most useful new evidence would be one of the following:

1. A model-specific Mars Gaming utility, SDK, firmware document or support response that explicitly describes lighting control for MCPWX/MCPWXW.
2. A trustworthy, model-specific USB report descriptor or capture showing an actual lighting command and its reversible settings.
3. Confirmation that the USB-C connection supports data (not just charging), followed by a read-only enumeration of the device in that mode.

Until then, arbitrary Output/Feature reports must not be sent. Do not copy commands from a different mouse merely because it reuses VID/PID 1EA7:0064 or 1EA7:0066.

## 7. GafiGlow safety boundary

GafiGlow 0.1.0–0.1.4 performs read-only enumeration and capability inspection. It does not call HID write, sendFeatureReport, HidD_SetFeature or HidD_SetOutputReport. No receiver or peripheral firmware is changed, and no undocumented device configuration is attempted. Local colour previews and profiles are preferences inside the app only.
