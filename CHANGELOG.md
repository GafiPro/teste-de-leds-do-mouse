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
