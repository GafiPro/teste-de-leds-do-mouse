# Hardware research — Mars Gaming MCPWXW

**Last checked:** 28 November 2026  
**Target:** the white colour variant of the Mars Gaming MCPWX 3-in-1 combo.

This document separates manufacturer-published facts from assumptions and items that still require a local USB scan.

## Confirmed from the manufacturer

The [official Mars Gaming MCPWX product page](https://marsgaming.eu/en/combos/mcpwx) offers the product in white and black. The product page describes:

- A full-size wireless keyboard with **rainbow breathing backlighting**.
- A wireless gaming mouse with **RGB lighting**, a 79 g weight and 800 / 1600 / 3200 DPI settings.
- **DualPro Link 2.4GPRO** wireless operation. The manufacturer says the keyboard and mouse each use their own dedicated USB channel and lists two wireless USB adapters in the box.
- USB-C and USB 2.0 connector entries in the specifications.
- A 360 × 260 mm mouse mat with a rainbow design and nanotextile / anti-slip rubber construction.

The manufacturer's specification table lists six mouse buttons. This agrees with counting the four labelled mouse buttons, the scroll-wheel click and the DPI button.

The page calls the lighting "FRGB" in its specifications, while the feature description identifies rainbow breathing on the keyboard and RGB on the mouse. Neither phrase, on its own, proves that arbitrary colours can be selected by software.

## Manufacturer documentation and software

The product page links a 1.96 MB download and a 5.69 MB manual. The linked attachments were not readable through the current documentation viewer (they were served with an unsupported ZIP content type), so their contents have **not** been treated as inspected evidence.

The product page does not expose a software download or a public HID/RGB command protocol in the product details reviewed. This is not proof that no private or bundled utility exists; the supplied manual / downloads still need local review if they contain further instructions.

## Third-party compatibility research

- OpenRGB's [current supported-devices pipeline](https://openrgb.org/devices_pipeline.html) was checked for the literal model/brand term "Mars"; no matching text was found on the page returned by the browser. The page is a dynamic device list, so this is a search result, not a proof of incompatibility.
- OpenRGB explicitly warns that it communicates with some hardware using reverse-engineered protocols and that incorrect commands have caused device damage in the past. GafiGlow therefore does not imitate unknown commands.
- The [HIDAPI project](https://github.com/libusb/hidapi) documents Windows support for USB HID and recommends HIDAPI for cross-platform HID communication.
- The [node-hid project](https://github.com/node-hid/node-hid) exposes HID enumeration data such as VID, PID, manufacturer, product, serial, interface, usage page and usage. Its API can enumerate devices without opening them.

## Current evidence table

| Question | Current finding | Confidence |
| --- | --- | --- |
| Is the mouse RGB-lit? | Yes, the manufacturer advertises RGB lighting. | High |
| Does the keyboard have rainbow lighting? | Yes, rainbow breathing backlighting is advertised. | High |
| Are the two devices on dedicated wireless channels? | Yes, the manufacturer describes dedicated channels and two USB adapters. | High |
| Can the mouse accept a user-selected static colour? | Not documented in the sources reviewed. | Unknown |
| Can the keyboard accept a user-selected static colour? | Not documented; manufacturer describes rainbow breathing. | Unknown |
| Can a public software utility configure this exact model? | No official utility was identified in the product details reviewed. | Low / incomplete |
| What are the USB VID/PID values on the user's PC? | Not yet collected. | Unknown |
| Is the USB-C cable a data link or charge-only? | Not established by the available product-page text. | Unknown |
| Does OpenRGB support this exact device? | No matching "Mars" entry was found in the returned list. | Low / incomplete |

## Required next investigation

1. Run GafiGlow on the computer with both dedicated USB receivers connected.
2. Save the HID + PnP diagnostic report.
3. Identify which VID/PID and usage collections belong to each receiver and its child interfaces.
4. Compare the identifiers against public device databases and source repositories.
5. Inspect the supplied manual and download package locally.
6. Only after protocol evidence exists, design a small, reversible and device-specific test plan. Until then all hardware communication remains read-only.

## Safety boundary

GafiGlow 0.1.0 performs enumeration only. It does not call HID `write`, `sendFeatureReport`, Windows `HidD_SetFeature` or `HidD_SetOutputReport`. No firmware or persistent device configuration is changed.
