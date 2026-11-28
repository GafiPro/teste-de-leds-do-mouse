# Changelog

## 0.1.2 — Combined receiver and HID capability diagnostics

- Corrected the hardware notes: the owner found two physical adapters, but one receiver alone serves both keyboard and mouse.
- Recorded that the second adapter is stored inside the mouse and still needs an independent scan.
- Distinguished one composite USB receiver from its multiple logical HID collections.
- Added a Windows read-only capability inspector using SetupAPI, HidD_GetPreparsedData and HidP_GetCaps.
- Reported Input, Output and Feature report lengths and capability counts per HID collection.
- Added a vendor-page capability summary for further investigation of 0xFFB5 and 0xFFBC.
- Kept all HID Input, Output and Feature report operations disabled.
- Added tests for capability summaries and a Windows CI validation step.
- Fixed null/undefined capability-summary input handling after the first CI run caught the edge case.

# Changelog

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
