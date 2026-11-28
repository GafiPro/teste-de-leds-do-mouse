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

The official product page lists two adapters and describes dedicated 2.4 GHz channels, while the manual's contents list one receiver. The owner's physical inspection now confirms that two adapters were supplied, and his use confirms that one receiver can serve both peripherals. The follow-up GafiGlow 0.1.2 scan now detects both 1EA7:0066 and 1EA7:0064 at the same time. The 0066 unit exposes keyboard and mouse collections; the 0064 unit exposes a mouse collection and a vendor-defined collection. This is consistent with two adapters being present, but the scan alone cannot map each physical adapter to its role. A one-at-a-time scan is still needed.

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

### Follow-up diagnostic — GafiGlow 0.1.2

The owner's 0.1.2 report now enumerates **both** receiver IDs in the same scan:

| VID:PID | Collections observed | Interpretation |
| --- | --- | --- |
| 1EA7:0066 | Keyboard (MI_00), mouse, system/consumer controls, 0xFFB5:0x0001, 0xFFBC:0x0088 | Composite keyboard + mouse receiver |
| 1EA7:0064 | Mouse, 0xFFB5:0x0001 | Additional mouse-style receiver |
| 058F:6364 | Vendor-defined HID + mass-storage device | Unrelated device; do not attribute it to the combo |

The Windows capability query found 9 HID interfaces in total, of which 6 were readable. Four were vendor-defined; exactly two vendor-defined interfaces had Output reports. Both are the 0xFFB5:0x0001 collections, one on each 1EA7 PID. Each exposes 8-byte Input and 8-byte Output reports, with no Feature reports. Some other collections returned Win32 error 5 when opened for read access; this is an access limitation, not evidence of a fault.

**Important protocol discovery:** a public HID descriptor for 1EA7:0064 shows a report ID 0xB5 followed by seven data bytes in both directions (8 bytes total). Public software implementations for the 1EA7:0064/0066 receiver family use the 0xFFB5:0x0001 collection for a status/battery protocol. One implementation documents a status-page read and an unsolicited status heartbeat; it does not document RGB control. This makes the 0xFFB5 output report a poor RGB candidate: its existence is real, but the available evidence points to status/battery, not lighting. This is evidence from related generic receiver hardware, **not proof that every Mars Gaming firmware revision behaves identically**.

The 0xFFBC:0x0088 collection on 1EA7:0066 exposes only a 2-byte Input report and no Output or Feature report in this scan. Its meaning remains unknown and it is not currently a candidate for sending lighting commands.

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
| Is 0xFFB5 an RGB channel? | Public implementations for the 1EA7:0064/0066 family use it for status/battery; no RGB command is documented. | Strong evidence against treating it as RGB, but exact Mars firmware not independently confirmed |
| Is 0xFFBC an RGB channel? | Only a 2-byte Input report was observed; no Output or Feature report. Meaning remains unknown. | Low |
| Can the mouse accept a user-selected static colour? | Not documented in the sources reviewed. | Unknown |
| Can the keyboard accept a user-selected static colour? | Not documented; manufacturer describes rainbow breathing and brightness/on-off controls. | Unknown |
| Is a custom lighting protocol available through the receiver? | Not established. | Unknown |
| How many physical USB adapters are in the owner's MCPWXW pack? | Two adapters: the second was stored inside the mouse. One adapter alone is sufficient for keyboard and mouse. The 0.1.2 scan saw both 1EA7:0066 and 1EA7:0064 simultaneously; the physical-to-ID mapping still needs an isolated scan. | High for physical count and one-receiver operation; medium for ID mapping |
| Is USB-C a data connection or charge-only? | Not established by the available documentation. | Unknown |

## Required next investigation

1. Run two isolated scans: first with only the adapter already known to connect keyboard and mouse, then with only the adapter found inside the mouse. Export both reports so we can map 1EA7:0066 and 1EA7:0064 to the physical adapters.
2. Keep 0xFFB5 classified as a likely status/battery protocol. Do not treat its Output report as an RGB command.
3. Keep 0xFFBC unclassified; its current report exposes Input only.
4. Continue looking for model-specific evidence for the mouse lighting and keyboard lighting. No arbitrary Output or Feature report should be sent while the command meaning is unknown.

## Safety boundary

GafiGlow 0.1.0 through 0.1.3 use read-only HID discovery. The 0.1.3 protocol hint is informational only. It does not call HID `write`, `sendFeatureReport`, Windows `HidD_SetFeature` or `HidD_SetOutputReport`. No firmware or persistent device configuration is changed. The vendor-defined usage pages are recorded as unknown until their descriptors and semantics are documented.


## GafiGlow 0.1.2 — Windows HID capability query

The diagnostic build uses Windows SetupAPI to enumerate present HID interfaces and opens each interface with read access only. It calls HidD_GetPreparsedData and HidP_GetCaps to collect the top-level collection usage, Input/Output/Feature report byte lengths, and the number of input/output/feature button and value capability entries.

Microsoft documents that HidP_GetCaps returns the HIDP_CAPS structure, including the three report lengths and capability counts:
- [HidP_GetCaps](https://learn.microsoft.com/en-us/windows-hardware/drivers/ddi/hidpi/nf-hidpi-hidp_getcaps)
- [HIDP_CAPS structure](https://learn.microsoft.com/en-us/windows-hardware/drivers/ddi/hidpi/ns-hidpi-_hidp_caps)
- [Preparsed data](https://learn.microsoft.com/en-us/windows-hardware/drivers/hid/preparsed-data)

This is not a raw report-descriptor dump and does not decode proprietary report fields. A non-zero Output or Feature report size on page 0xFFB5 or 0xFFBC is a lead for further documentation research, not proof of an RGB command. GafiGlow 0.1.2 still sends no HID Input, Output or Feature reports and does not change device state.


## GafiGlow 0.1.3 — evidence-based protocol hint

The 0.1.3 diagnostic UI recognises the exact combination VID 1EA7, PID 0064/0066, Usage Page 0xFFB5, Usage 0x0001 and labels it as a publicly documented status/battery collection. The hint explicitly says that RGB control is not established. This is only an evidence note: GafiGlow still sends no HID Input, Output or Feature reports.
