# Chrome Extension Guide

## Supported Browsers

- **Microsoft Edge Canary for Android** — inherited Kiwi's extension support patches
- **Lemur Browser** — Chromium fork with extension support
- Any Chromium-based Android browser that supports loading unpacked MV3 extensions

**Not supported:** Stock Android Chrome (no extension support — use the [CDP CLI](CDP_CLI.md) instead).

## Installation

### 1. Build the extension

```bash
cd solana-mwa-injector
npm install
npm run build:core
npm run build:extension
```

### 2. Load in browser

1. Open your browser's extension management page:
   - Edge Canary: `edge://extensions`
   - Lemur: `chrome://extensions`
2. Enable **Developer mode**
3. Tap **Load unpacked**
4. Select the `packages/chrome-extension/` directory

### 3. Verify

1. Navigate to a Solana dApp (e.g., Jupiter, Raydium)
2. Open the wallet connection modal
3. "Mobile Wallet Adapter" should appear in the wallet list

## Usage

### Enable/Disable

Tap the extension icon in the toolbar to open the popup. Toggle the switch to enable or disable injection. **Reload the page** after toggling for the change to take effect.

### How it works

1. The content script runs at `document_start` — before any page JavaScript executes
2. It checks whether injection is enabled via `chrome.storage.local`
3. If enabled, it injects a `<script>` tag pointing to the bundled IIFE
4. The IIFE runs in the page's main world (not the extension's isolated world)
5. `registerMwa()` registers the MWA wallet via the wallet-standard event protocol
6. The script element removes itself after loading

### CSP Compatibility

Extension `web_accessible_resources` bypass the page's Content Security Policy, so the injection works even on pages with strict CSP headers.

## Permissions

| Permission | Why |
|-----------|-----|
| `storage` | Persist the enable/disable toggle state |

The extension does **not** request `tabs`, `activeTab`, `webRequest`, or any other sensitive permissions.

## Troubleshooting

See [TROUBLESHOOTING.md](TROUBLESHOOTING.md) for common issues.
