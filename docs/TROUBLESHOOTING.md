# Troubleshooting

## GafiGlow says node-hid is unavailable

1. Close the app.
2. Run `npm install` from the project directory.
3. Check that the Node.js version is 22.12 or newer.
4. Start the app again with `npm start`.

If the native module failed to build, copy the complete terminal error into an issue. Do not download random DLL files.

## No devices appear

- Confirm both USB receivers are connected; the manufacturer specifies separate dedicated receivers for keyboard and mouse.
- Try another USB port.
- Check Windows Device Manager.
- Run `npm run diagnose:windows` and inspect the generated report.
- Note that some devices may not expose every interface through HIDAPI.

## Devices appear, but there is no RGB control

That is expected in version 0.1.0. Device discovery does not reveal a vendor lighting protocol by itself. No colour command is sent until the protocol is identified and tested.

## Profile import fails

The JSON file must contain an array of profile objects with a name of at most 32 characters and a six-digit HEX colour such as `#8175F5`.
