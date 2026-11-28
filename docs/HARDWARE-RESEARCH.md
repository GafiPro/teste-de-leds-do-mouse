# Hardware research — Mars Gaming MCPWXW

**Last checked:** 28 November 2026  
**Target:** the white colour variant of the Mars Gaming MCPWX 3-in-1 combo.

This document separates manufacturer-published facts from observations from the owner's computer and third-party compatibility evidence.

## Confirmed from the manufacturer

The [official Mars Gaming MCPWX product page](https://marsgaming.eu/pt/combos/mcpwx) offers the product in white and black. The product page describes:

- A full-size wireless keyboard with **rainbow breathing backlighting**.
- A wireless gaming mouse with **RGB lighting**, a 79 g weight and 800 / 1600 / 3200 DPI settings.
- **DualPro Link 2.4GPRO** wireless operation. The current product page says each peripheral has its own dedicated USB channel and lists two wireless USB adapters in the box.
- A 360 × 260 mm mouse mat with a rainbow design and nanotextile / anti-slip rubber construction.

The manufacturer's specification table lists six mouse buttons. This agrees with counting the four labelled mouse buttons, the scroll-wheel click and the DPI button.

The page calls the lighting "FRGB" in its specifications, while the feature description identifies rainbow breathing on the keyboard and RGB on the mouse. Neither phrase, on its own, proves that arbitrary colours can be selected by software.

## Manufacturer manual: controls and a documentation discrepancy

The [MCPWX manual PDF](https://media.ldlc.com/bo/file/fiches/pdf/manuel/mars_gaming/MCPWX_MANUAL.pdf) describes the keyboard lighting control as:
- Fn + Insert once: lighting on / brightness control.
- Fn + Insert twice: lighting off.

For the mouse, the manual illustrates a three-position physical switch: power off, power on with lighting off, and power on with lighting on. It does not document a custom colour picker, a selectable static colour, or a software lighting protocol.

The owner has now confirmed that his MCPWXW pack contains **two physical USB adapters**: one was already connected, and a second was stored inside the mouse. He also confirmed that **one adapter alone is sufficient for the keyboard and mouse to work together**. The first diagnostic report shows exactly that arrangement: one connected 1EA7:0066 composite USB device exposing separate logical HID collections for keyboard, mouse and related controls. These multiple HID collections are not separate physical adapters.

The official product page lists two adapters and describes dedicated 2.4 GHz channels, while the manual's contents list one receiver. The owner's physical inspection now confirms that two adapters were supplied, and his use confirms that one receiver can serve both peripherals. The second adapter has not yet been connected and scanned independently, so we do not yet know whether it is identical, an alternative, or intended for a different configuration.

## Owner's diagnostic report — 28 November 2026

The GafiGlow 0.1.0 report was collected on Windows 10 x64 (build 10.0.19045). It reported 10 HID collections and 26 Windows PnP entries.

### Main candidate: 1EA7:0066

Six HID collections in the report use **VID:PID 1EA7:0066** and the product string **"2.4G Mouse"**:

| Interface | Usage page | Usage | Windows / HID interpretation |
| --- | --- | --- | --- |
| MI_00 | 0x0001 (Generic Desktop) | 0x0006 | Keyboard |
| MI_01 | 0x0001 (Generic Desktop) | 0x0002 | Mouse |
| MI_01 | 0x0001 (Generic Desktop) | 0x0080 | System-control collection |
| MI_01 | 0x000C (Consumer) | 0x0001 | Consumer-control collection |
| MI_01 | 0xFFB5 | 0x0001 | Vendor-defined HID collection |
| MI_01 | 0xFFBC | 0x0088 | Vendor-defined HID collection |

Windows PnP also reports a USB composite device with VID:PID 1EA7:0066 and child nodes including keyboard, mouse and vendor-defined HID interfaces.

**Important:** this identifies a composite 2.4 GHz receiver/interface set, not the Mars Gaming retail model with certainty. The manufacturer string in the report is "(Standard system devices)", which is a Windows driver label, not a confirmed manufacturer identity.

### Public USB-ID and research match

The USB ID registry associates VID 1EA7 with SHARKOON Technologies GmbH and lists PID 0066 as the Mediatrack Edge Mini Keyboard. That association is not a reliable retail-model identification on its own.

A University of Tartu master's thesis, *Radio Based Analysis of Wireless Mice and Keyboards using Proprietary Protocols* (2025), documents a different Qware Nottingham wireless keyboard/mouse combo whose USB receiver reports the same:
- VID 0x1EA7;
- PID 0x0066;
- product string "2.4G Mouse";
- mouse and keyboard HID interfaces.

The thesis explicitly notes that the USB ID labels do not match the Qware retail device, and suggests that the devices may share an RF chip. This is strong evidence that 1EA7:0066 is a reused/generic receiver identity, but it does **not** prove that the Qware and Mars devices share firmware, radio protocol, or lighting support.

The thesis documents the receiver's standard mouse/keyboard HID collections. It does not establish that the vendor-defined collections (0xFFB5 and 0xFFBC) are RGB controls.

## Other devices in the owner's report

The following IDs are not the 1EA7:0066 candidate and should not be attributed to the MCPWX without separate evidence:

- **046D:C542** — Logitech Wireless Receiver.
- **054C:0CE6** — Sony DualSense Wireless Controller.
- **058F:6364** — a device reported by Windows as "Mass Storage Device".

## Current evidence table

| Question | Current finding | Confidence |
| --- | --- | --- |
| Is the MCPWX mouse RGB-lit? | Yes, the manufacturer advertises RGB lighting. | High |
| Does the MCPWX keyboard have rainbow lighting? | Yes, rainbow breathing backlighting is advertised. | High |
| Does the owner's PC expose a likely 2.4 GHz combo receiver? | Yes: 1EA7:0066, product string "2.4G Mouse", with mouse and keyboard interfaces. | High |
| Is 1EA7:0066 unique to the Mars MCPWX? | No; the same ID/string/interface combination is documented for another retail combo. | High |
| Are 0xFFB5 and 0xFFBC related to RGB? | Unknown. They are vendor-defined HID usage pages; their purpose is not decoded. | Unknown |
| Can the mouse accept a user-selected static colour? | Not documented in the sources reviewed. | Unknown |
| Can the keyboard accept a user-selected static colour? | Not documented; manufacturer describes rainbow breathing and brightness/on-off controls. | Unknown |
| Is a custom lighting protocol available through the receiver? | Not established. | Unknown |
| How many physical USB adapters are in the owner's MCPWXW pack? | Two adapters: the second was stored inside the mouse. One adapter alone is sufficient for the keyboard and mouse to work together. The second adapter has not yet been scanned independently. | High for physical count and one-receiver operation; unknown for second-adapter identity |
| Is USB-C a data connection or charge-only? | Not established by the available documentation. | Unknown |

## Required next investigation

1. Keep the receiver that you already used connected and capture the HID capability report in GafiGlow 0.1.2.
2. In a separate scan, unplug that receiver and connect only the adapter found inside the mouse. Compare its VID/PID and HID collections. Do not assume it is identical until this scan is complete.
3. Compare the Input, Output and Feature report lengths and capability counts for the standard collections and the vendor-defined 0xFFB5 / 0xFFBC collections.
4. Check whether model-specific documentation or trusted source code describes those vendor-defined usages.
5. Distinguish the presence of Output/Feature reports from proof of RGB control; these are only structural capabilities.
6. Do not send any Output or Feature report until its exact meaning and format are supported by reliable, model-specific evidence.

## Safety boundary

GafiGlow 0.1.0 performs enumeration only. It does not call HID `write`, `sendFeatureReport`, Windows `HidD_SetFeature` or `HidD_SetOutputReport`. No firmware or persistent device configuration is changed. The vendor-defined usage pages are recorded as unknown until their descriptors and semantics are documented.


## GafiGlow 0.1.2 — Windows HID capability query

The diagnostic build uses Windows SetupAPI to enumerate present HID interfaces and opens each interface with read access only. It calls HidD_GetPreparsedData and HidP_GetCaps to collect the top-level collection usage, Input/Output/Feature report byte lengths, and the number of input/output/feature button and value capability entries.

Microsoft documents that HidP_GetCaps returns the HIDP_CAPS structure, including the three report lengths and capability counts:
- [HidP_GetCaps](https://learn.microsoft.com/en-us/windows-hardware/drivers/ddi/hidpi/nf-hidpi-hidp_getcaps)
- [HIDP_CAPS structure](https://learn.microsoft.com/en-us/windows-hardware/drivers/ddi/hidpi/ns-hidpi-_hidp_caps)
- [Preparsed data](https://learn.microsoft.com/en-us/windows-hardware/drivers/hid/preparsed-data)

This is not a raw report-descriptor dump and does not decode proprietary report fields. A non-zero Output or Feature report size on page 0xFFB5 or 0xFFBC is a lead for further documentation research, not proof of an RGB command. GafiGlow 0.1.2 still sends no HID Input, Output or Feature reports and does not change device state.
