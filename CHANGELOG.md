# Changelog

## 0.1.4 — Corrected MCPWXW lighting and receiver findings

- Confirmed the manufacturer's description: the keyboard and mouse use separate dedicated 2.4 GHz channels and the box contains two USB adapters.
- Removed the incorrect instruction to scan one adapter at a time; the owner must keep both connected.
- Updated the hardware assessment: keyboard is FRGB/rainbow breathing; mouse has RGB, but no model-specific software colour protocol is documented.
- Added the keyboard's documented Fn + Insert lighting/brightness and off control to the research notes.
- Clarified that the 1EA7 0xFFB5 collection is associated in public implementations with generic mouse status/battery, not a confirmed RGB command.
- Clarified that 0xFFBC is Input-only in the owner's report and remains unidentified.
- Updated the interface wording so the on-screen colour picker is clearly labelled as a preview and not a hardware control.
- Kept HID communication read-only; no Output or Feature reports are sent.

## 0.1.3 — Evidence-based 1EA7 protocol identification

- Added a protocol hint for the 1EA7:0064/0066 0xFFB5:0x0001 collection.
- Identified the publicly documented use of this collection as mouse status/battery, not a confirmed RGB interface.
- Displayed the hint beside HID capability details while keeping RGB writes disabled.
- Updated hardware research with the 0.1.2 scan showing both receiver IDs at the same time.
- Documented that 0xFFBC:0x0088 remains unknown and currently exposes Input only.
- Added tests for protocol-hint matching and false-positive prevention.
- Kept the entire HID path read-only; no reports are sent.

## 0.1.2 — Combined receiver and HID capability diagnostics

- Added a Windows read-only capability inspector using SetupAPI, HidD_GetPreparsedData and HidP_GetCaps.
- Reported Input, Output and Feature report lengths and capability counts per HID collection.
- Added a vendor-page capability summary for further investigation of 0xFFB5 and 0xFFBC.
- Kept all HID Input, Output and Feature report operations disabled.
- Added tests for capability summaries and a Windows CI validation step.
- Fixed null/undefined capability-summary input handling after the first CI run caught the edge case.

## 0.1.1 — Hardware diagnostic refinement

- Recorded the owner's first USB/HID diagnostic results in the hardware research notes.
- Documented the 1EA7:0066 generic receiver match and the remaining uncertainty.
- Displayed HID Usage Page and Usage values in hexadecimal.
- Labelled vendor-defined HID collections without guessing their purpose.
- Added tests for vendor-defined usage-page classification.
- Kept all hardware communication read-only.

## 0.1.0 — Initial development build

- Created the GafiGlow Electron desktop foundation.
- Added read-only HID enumeration through node-hid.
- Added Windows PnP metadata collection.
- Added privacy-conscious diagnostic JSON export.
- Added local colour previews and profile import/export.
- Added original GafiGlow SVG logo assets and Windows icon generation.
- Added tests and Windows GitHub Actions packaging.
- RGB writes remain disabled pending exact hardware identification and protocol evidence.
