#!/usr/bin/env bash
set -euo pipefail

SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
ROOT_DIR="$(dirname "$SCRIPT_DIR")"

cd "$ROOT_DIR"

echo "=== Solana MWA Injector — Full Build ==="
echo ""

echo "[1/4] Building core payload..."
npm run build:core
echo ""

echo "[2/4] Building Chrome extension..."
npm run build:extension
echo ""

echo "[3/4] Building CDP CLI..."
npm run build:cli
echo ""

echo "[4/4] Building userscript..."
npm run build:userscript
echo ""

echo "=== Build complete ==="
echo ""
echo "Outputs:"
echo "  Core IIFE:        packages/core/dist/mwa-inject.iife.js ($(wc -c < packages/core/dist/mwa-inject.iife.js) bytes)"
echo "  Core IIFE (min):  packages/core/dist/mwa-inject.iife.min.js ($(wc -c < packages/core/dist/mwa-inject.iife.min.js) bytes)"
echo "  Chrome Extension: packages/chrome-extension/ (load unpacked)"
echo "  CDP CLI:          packages/cdp-cli/dist/cli.js"
echo "  Userscript:       packages/userscript/dist/mwa-inject.user.js"
