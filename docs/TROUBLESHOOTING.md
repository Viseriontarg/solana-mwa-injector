# Troubleshooting

## General Issues

### Wallet doesn't appear in the dApp's wallet list

1. **Check the console.** Open DevTools (or remote inspect via `chrome://inspect`) and look for `[MWA Injector]` messages:
   - `Already active, skipping duplicate injection.` — the wallet was already registered (possibly by the dApp itself)
   - `Mobile Wallet Adapter registered successfully.` — injection worked; the dApp may need to re-scan wallets (try reloading)
   - `Failed to register MWA wallet: ...` — something went wrong; check the error message

2. **Ensure HTTPS.** MWA requires `isSecureContext`, which means the page must be served over HTTPS. HTTP pages will not work.

3. **Reload the page.** Some dApps cache their wallet list. A full reload (`Ctrl+Shift+R` / pull-to-refresh) forces re-discovery.

4. **Check for "Desktop mode."** If the browser is in desktop mode, the User-Agent string won't contain "Android", and `getIsLocalAssociationSupported()` returns `false`. Turn off desktop mode (Request Mobile Site).

### Two "Mobile Wallet Adapter" entries in the wallet list

The dApp has its own MWA integration. The injector's idempotency guard (`window.__MWA_INJECTOR_ACTIVE__`) prevents double-registration from the injector itself, but it can't prevent the dApp's independent registration. This is cosmetic — both entries point to the same wallet app.

## Chrome Extension Issues

### Extension doesn't load on my Android browser

Only browsers with MV3 extension support work:
- **Microsoft Edge Canary for Android** — supports loading unpacked extensions
- **Lemur Browser** — Chromium fork with extension support
- **Stock Chrome for Android** — does NOT support extensions; use the CDP CLI instead

### Extension is loaded but wallet doesn't appear

1. Check that the extension is **enabled** (tap the extension icon → toggle should be on)
2. Check the browser console for `[MWA Injector]` messages
3. Verify `lib/mwa-inject.iife.js` exists in the extension directory (run `npm run build:extension` to regenerate)

## CDP CLI Issues

### `Failed to run: adb forward ...`

- Is ADB installed? Run `adb version` to check.
- Is the device connected? Run `adb devices` to verify.
- Is USB debugging enabled? Check Settings → Developer options → USB debugging.
- Did you authorize the computer? Check for an authorization prompt on the Android device.

### `Failed to list tabs`

- Is Chrome running on the device? Open Chrome and navigate to any page.
- Is the port already in use? Try a different port: `--port 9223`
- Is another DevTools session connected? Only one CDP client can connect to a tab at a time. Close `chrome://inspect` or any other DevTools windows.

### No inspectable tabs found

- Open at least one tab in Chrome on the device.
- Some system pages (e.g., `chrome://`) are not inspectable.
- Navigate to an HTTPS website first.

### Connection drops after a while

The CDP connection may time out if the device sleeps. Keep the device awake during testing (Developer options → Stay awake while charging).

## Userscript Issues

### Userscript doesn't trigger on page load

1. Verify the userscript is **enabled** in Violentmonkey's dashboard
2. Check that the page URL matches `https://*/*` (HTTP pages are excluded)
3. Try disabling and re-enabling the userscript

### Wallet events don't fire (sandbox issue)

Ensure the userscript has `@grant none` in its metadata. If Violentmonkey wraps `window` in a proxy (which happens with any `@grant` other than `none`), wallet-standard's `CustomEvent` dispatch breaks silently.

### Changes to the core payload aren't reflected

After rebuilding the core (`npm run build:core`), you must also rebuild the userscript (`npm run build:userscript`) and reinstall it in Violentmonkey.
