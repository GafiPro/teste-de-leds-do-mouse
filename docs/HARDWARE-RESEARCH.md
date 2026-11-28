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

There is a packaging/documentation discrepancy: the manual's contents list one wireless USB receiver, while the current official product page lists two adapters. The owner's diagnostic report currently shows one physical USB composite device with the 1EA7:0066 ID. We therefore need separate scans with each supplied receiver connected individually before deciding whether both adapters are represented.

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
| Does the owner's PC currently show two separate MCPWX receivers? | No: the report contains one 1EA7:0066 composite USB device. | High for this scan |
| Is USB-C a data connection or charge-only? | Not established by the available documentation. | Unknown |

## Required next investigation

1. Confirm whether both supplied USB adapters are connected.
2. Run separate read-only scans with only receiver A connected, then only receiver B connected, so that each adapter can be identified without ambiguity.
3. Inspect the supplied package/manual and any manufacturer download locally.
4. Add safe HID report-descriptor / capability inspection for the vendor-defined collections, without sending output or feature reports.
5. Compare the descriptor structure against model-specific documentation or trusted code.
6. Only if a documented, model-specific lighting command is found, design a reversible test with a clear recovery path.

## Safety boundary

GafiGlow 0.1.0 performs enumeration only. It does not call HID `write`, `sendFeatureReport`, Windows `HidD_SetFeature` or `HidD_SetOutputReport`. No firmware or persistent device configuration is changed. The vendor-defined usage pages are recorded as unknown until their descriptors and semantics are documented.
