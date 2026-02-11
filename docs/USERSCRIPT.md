# Userscript Guide

The userscript wraps the core MWA injection payload with Greasemonkey/Violentmonkey metadata, allowing installation on Firefox Android via a userscript manager.

## Supported Setup

- **Browser:** Firefox for Android (Nightly or standard)
- **Userscript manager:** [Violentmonkey](https://violentmonkey.github.io/) (recommended) or Tampermonkey

## Installation

### 1. Install Violentmonkey

1. Open Firefox on Android
2. Go to [Violentmonkey on AMO](https://addons.mozilla.org/en-US/firefox/addon/violentmonkey/)
3. Install the extension

### 2. Build the userscript

```bash
cd solana-mwa-injector
npm install
npm run build:core
npm run build:userscript
```

The output is `packages/userscript/dist/mwa-inject.user.js`.

### 3. Install the userscript

**Option A — via local file server:**
```bash
# Serve the file locally
cd packages/userscript/dist
npx serve .
```
Open `http://<your-ip>:3000/mwa-inject.user.js` in Firefox on your Android device. Violentmonkey will prompt you to install it.

**Option B — via file transfer:**
1. Copy `mwa-inject.user.js` to your Android device
2. Open it in Firefox
3. Violentmonkey will detect it as a userscript and offer to install

## Userscript Metadata

```
// @name         Solana MWA Injector
// @match        https://*/*
// @run-at       document-start
// @grant        none
```

### Why `@grant none`?

This is critical. Without `@grant none`, the userscript runs in a sandboxed scope where `window` is a wrapped proxy object. Wallet Standard's event protocol uses `CustomEvent` dispatched on the real `window` — the proxy wrapper breaks this. `@grant none` tells the userscript manager to run the script directly in the page's scope.

### Why `@run-at document-start`?

Runs the script before the page's own JavaScript executes, ensuring the MWA wallet is registered before any dApp code scans for wallets. This prevents a "no wallets found" flash.

## Updating

After rebuilding the core payload, re-run `npm run build:userscript` and reinstall the userscript.

## Troubleshooting

See [TROUBLESHOOTING.md](TROUBLESHOOTING.md) for common issues.
