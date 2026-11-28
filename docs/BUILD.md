# Build

## Requirements

- Windows 10/11 x64 recommended for hardware diagnostics and Windows packaging.
- Node.js 22.12+ and npm.
- Network access for the first dependency installation.

## Development

```powershell
npm install
npm start
```

## Tests

```powershell
npm test
```

## Generate icons and build portable Windows x64

```powershell
npm run build:win
```

The build script converts the source SVG icon into a PNG and an ICO using Sharp and png-to-ico, then electron-builder creates the portable executable in `dist/`.

## GitHub Actions

Every push to `main`, pull request and manual workflow run executes the Node tests and builds the Windows portable package. The executable is uploaded as a workflow artifact.

The project is not code-signed. Windows SmartScreen may show a publisher warning for unsigned personal builds.
