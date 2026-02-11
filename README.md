# Solana MWA Injector

Inject the [Solana Mobile Wallet Adapter (MWA)](https://github.com/solana-mobile/mobile-wallet-adapter) into arbitrary mobile web pages for testing — without requiring dApps to integrate it themselves.

This monorepo provides three delivery mechanisms for a single shared injection payload:

| Approach | Browser | Target User | Injection Timing |
|----------|---------|-------------|-------------------|
| **Chrome Extension** (MV3) | Edge Canary Android, Lemur Browser | Testers, QA | `document_start` (before page JS) |
| **CDP CLI Tool** | Stock Android Chrome | Developers | `addScriptToEvaluateOnNewDocument` (earliest possible) |
| **Userscript** | Firefox Android + Violentmonkey | Power users | `@run-at document-start` |

## Quick Start

```bash
# Install dependencies
npm install

# Build everything
npm run build
# — or individually —
npm run build:core
npm run build:extension
npm run build:cli
npm run build:userscript
```

## Packages

### `packages/core` — Shared Injection Payload

The heart of the project. A single TypeScript entry point bundled by esbuild into a self-contained IIFE that calls `registerMwa()` from `@solana-mobile/wallet-standard-mobile`.

**Output:** `dist/mwa-inject.iife.js` (~210 KB) and `dist/mwa-inject.iife.min.js` (~84 KB)

### `packages/chrome-extension` — Manifest V3 Extension

Install once in a Chromium browser with extension support (Edge Canary Android, Lemur Browser). Every HTTPS page gets MWA injected at `document_start`. Includes a popup toggle to enable/disable.

**Usage:** Load unpacked from `packages/chrome-extension/` in your browser's extension manager.

See [docs/CHROME_EXTENSION.md](docs/CHROME_EXTENSION.md) for details.

### `packages/cdp-cli` — Chrome DevTools Protocol CLI

For **stock Android Chrome** — no alternative browser needed. Connects via ADB + CDP to inject the payload before any page JavaScript runs.

```bash
# With a USB-connected Android device:
node packages/cdp-cli/dist/cli.js

# Or with options:
node packages/cdp-cli/dist/cli.js --port 9222 --serial <device-serial>
```

See [docs/CDP_CLI.md](docs/CDP_CLI.md) for details.

### `packages/userscript` — Userscript for Firefox Android

Install `dist/mwa-inject.user.js` in Violentmonkey (or Tampermonkey) on Firefox Android.

See [docs/USERSCRIPT.md](docs/USERSCRIPT.md) for details.

## How It Works

The Wallet Standard uses a **bidirectional event discovery pattern**:

1. Wallets dispatch `wallet-standard:register-wallet` and listen for `wallet-standard:app-ready`
2. dApps do the reverse

This means even late injection works because the wallet re-registers when it hears `app-ready`. However, early injection (before page JS) is preferred for reliability — all three delivery mechanisms target the earliest possible injection point.

The core payload:
1. Guards against double-injection via `window.__MWA_INJECTOR_ACTIVE__`
2. Calls `registerMwa()` with sensible defaults (origin-based app identity, localStorage auth cache, mainnet + devnet chains)
3. Logs success/failure to console

## Documentation

- [Architecture](docs/ARCHITECTURE.md)
- [Chrome Extension Guide](docs/CHROME_EXTENSION.md)
- [CDP CLI Guide](docs/CDP_CLI.md)
- [Userscript Guide](docs/USERSCRIPT.md)
- [Troubleshooting](docs/TROUBLESHOOTING.md)

## License

Apache-2.0
