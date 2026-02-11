# CDP CLI Guide

The CDP CLI tool injects the MWA wallet into **stock Android Chrome** — no alternative browser needed. It uses the Chrome DevTools Protocol over ADB to inject the payload before any page JavaScript runs.

## Prerequisites

1. **Node.js 18+** installed on your computer
2. **ADB** (Android Debug Bridge) installed and on your PATH
   - Comes with [Android SDK Platform Tools](https://developer.android.com/tools/releases/platform-tools)
3. **USB debugging** enabled on your Android device
   - Settings → Developer options → USB debugging
4. **Chrome** running on the Android device
5. USB cable connecting the device to your computer

## Installation & Build

```bash
cd solana-mwa-injector
npm install
npm run build:core
npm run build:cli
```

## Usage

### Basic usage

```bash
node packages/cdp-cli/dist/cli.js
```

This will:
1. Forward port 9222 via ADB to Chrome's DevTools socket
2. Discover all open Chrome tabs
3. Inject the MWA wallet into each tab
4. Stay running — every new navigation automatically gets the wallet

Press `Ctrl+C` to stop and clean up the ADB port forward.

### Options

```
Options:
  -p, --port <port>      Local TCP port for ADB forwarding (default: "9222")
  -s, --serial <serial>  ADB device serial (if multiple devices connected)
  --payload <path>       Path to a custom IIFE payload
  -V, --version          Output version number
  -h, --help             Display help
```

### Multiple devices

If you have multiple Android devices connected, specify the target device:

```bash
# List connected devices
adb devices

# Inject into a specific device
node packages/cdp-cli/dist/cli.js --serial DEVICE_SERIAL
```

### Custom payload

You can inject a custom IIFE bundle instead of the default core payload:

```bash
node packages/cdp-cli/dist/cli.js --payload /path/to/custom-payload.js
```

## How It Works

```
Your computer                          Android device
─────────────                          ──────────────
adb forward tcp:9222 ──────────────→   chrome_devtools_remote (Unix socket)

GET /json ─────────────────────────→   Returns list of inspectable tabs

WebSocket connect ─────────────────→   Tab's CDP debugger
  Page.addScriptToEvaluateOnNewDocument(payload)
  Runtime.evaluate(payload)
  (connection stays open)
```

### `Page.addScriptToEvaluateOnNewDocument`

This CDP method registers a script that runs before the document is created on every future navigation. This is the **earliest possible injection point** — earlier than a content script's `document_start`.

The injection persists as long as the CDP WebSocket connection remains open. When you stop the CLI (`Ctrl+C`), the persistent injection is removed.

### `Runtime.evaluate`

Since `addScriptToEvaluateOnNewDocument` only affects future navigations, we also call `Runtime.evaluate` to inject the payload into the currently loaded page immediately.

## Troubleshooting

See [TROUBLESHOOTING.md](TROUBLESHOOTING.md) for common issues.
