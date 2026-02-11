# Architecture

## Overview

```
solana-mwa-injector/
├── packages/
│   ├── core/                 ← Shared IIFE bundle (the actual wallet registration)
│   ├── chrome-extension/     ← MV3 extension that injects the IIFE into page's main world
│   ├── cdp-cli/              ← Node CLI that injects via Chrome DevTools Protocol over ADB
│   └── userscript/           ← Wraps IIFE with Greasemonkey metadata for Violentmonkey/Tampermonkey
├── docs/
└── scripts/
```

## Build Dependency Graph

```
packages/core (builds first)
    ↓ produces dist/mwa-inject.iife.js
    ├── packages/chrome-extension (copies IIFE to lib/)
    ├── packages/cdp-cli (reads IIFE at runtime)
    └── packages/userscript (wraps IIFE with GM header)
```

All three delivery mechanisms consume the same IIFE bundle from `packages/core`. The core must be built first.

## Core Payload (`packages/core`)

### What it does

The entry point `src/inject-payload.ts` is a self-executing function that:

1. **Guards against double-injection** — checks `window.__MWA_INJECTOR_ACTIVE__` to prevent registering the wallet twice if multiple injection mechanisms are active simultaneously.

2. **Registers the MWA wallet** — calls `registerMwa()` from `@solana-mobile/wallet-standard-mobile` with:
   - `appIdentity.uri` = `window.location.origin` (identifies the dApp to the wallet)
   - `authorizationCache` = `createDefaultAuthorizationCache()` (persists auth tokens in localStorage)
   - `chains` = `[SOLANA_MAINNET_CHAIN, SOLANA_DEVNET_CHAIN]`
   - `chainSelector` = `createDefaultChainSelector()`
   - `onWalletNotFound` = `createDefaultWalletNotFoundHandler()`

3. **Logs to console** — success or failure, prefixed with `[MWA Injector]`.

### Bundle strategy

esbuild produces a self-contained IIFE with:
- All dependencies inlined (no external imports at runtime)
- `stream` module shimmed to an empty export (avoids Node.js polyfill from qrcode's server-side rendering path)
- Two outputs: readable (~210 KB) and minified (~84 KB)

## Wallet Standard Discovery Protocol

The Wallet Standard uses a bidirectional event pattern:

```
Wallet side:                          dApp side:
─────────────                         ──────────
dispatch 'register-wallet' ──────→    listens for 'register-wallet'
listens for 'app-ready'    ←──────    dispatch 'app-ready'
```

When a dApp calls `getWallets()`, it dispatches `wallet-standard:app-ready`. Any wallet listening (including ours) responds by re-dispatching `wallet-standard:register-wallet`. This means:

- **Late injection still works** — even if our code runs after the dApp's initial wallet scan, the dApp's next `app-ready` event triggers re-registration.
- **Early injection is preferred** — avoids a brief "no wallets found" flash in the UI.

## Chrome Extension (`packages/chrome-extension`)

### Isolated World Problem

Chrome extension content scripts run in an **isolated world** — they share the DOM with the page but have a separate `window` object. Wallet Standard events are `CustomEvent`s dispatched on the page's `window`, so calling `registerMwa()` from the content script's isolated world would fail silently.

### Solution: Main World Injection

1. Content script runs at `document_start` (before any page JS)
2. Creates `<script src="chrome.runtime.getURL('lib/mwa-inject.iife.js')">`
3. Appends to `document.documentElement` (exists at `document_start`, unlike `head`/`body`)
4. IIFE executes in the **page's main world** where wallet events work correctly
5. Script element self-removes after loading (cleanup)

The IIFE file is listed in `web_accessible_resources` so the page can load it.

### Enable/Disable Toggle

- Background service worker stores state in `chrome.storage.local`
- Content script checks the toggle before injecting
- Popup UI provides a simple on/off switch
- Page reload required after toggling (by design — no dynamic injection/removal)

## CDP CLI (`packages/cdp-cli`)

### Injection Flow

```
1. adb forward tcp:9222 localabstract:chrome_devtools_remote
2. GET http://localhost:9222/json → list of inspectable tabs
3. For each tab:
   a. Connect WebSocket to tab's debugger URL
   b. Page.addScriptToEvaluateOnNewDocument(source) → persistent injection
   c. Runtime.evaluate(expression) → inject into current page
4. Keep WebSocket connections alive → new navigations auto-injected
```

### Why `addScriptToEvaluateOnNewDocument`?

This CDP method injects a script that runs **before the document even exists** — earlier than `document_start` in extension terms. It persists across navigations as long as the CDP session stays open.

### Why also `Runtime.evaluate`?

`addScriptToEvaluateOnNewDocument` only affects **future** navigations. For the currently loaded page, we also run `Runtime.evaluate` to inject immediately.

## Userscript (`packages/userscript`)

The build script prepends Greasemonkey metadata to the core IIFE:

- `@match https://*/*` — run on all HTTPS pages
- `@run-at document-start` — earliest possible timing
- `@grant none` — **critical**: without this, the script runs in a sandbox where `window` is a wrapped proxy, breaking wallet-standard's `CustomEvent` dispatch

## Security Considerations

- All injection targets HTTPS only (`isSecureContext` is required by MWA)
- The extension uses only standard MV3 APIs with minimal permissions (`storage` only)
- The CDP CLI requires physical USB access to the device (not remotely exploitable)
- No secrets or credentials are stored or transmitted
