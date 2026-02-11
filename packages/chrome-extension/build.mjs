import * as esbuild from 'esbuild';
import { copyFileSync, mkdirSync, existsSync } from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const coreDistDir = path.join(__dirname, '..', 'core', 'dist');
const libDir = path.join(__dirname, 'lib');

// Ensure lib/ directory exists
mkdirSync(libDir, { recursive: true });

// Copy core IIFE into extension's lib/ directory
const coreBundlePath = path.join(coreDistDir, 'mwa-inject.iife.js');
if (!existsSync(coreBundlePath)) {
  console.error('[extension] ERROR: Core bundle not found. Run "npm run build:core" first.');
  process.exit(1);
}
copyFileSync(coreBundlePath, path.join(libDir, 'mwa-inject.iife.js'));
console.log('[extension] Copied core IIFE to lib/');

// Build content script
await esbuild.build({
  entryPoints: [path.join(__dirname, 'src/content-script.ts')],
  bundle: false,
  outfile: path.join(__dirname, 'dist/content-script.js'),
  format: 'iife',
  platform: 'browser',
  target: ['chrome100'],
  logLevel: 'info',
});

// Build background service worker
await esbuild.build({
  entryPoints: [path.join(__dirname, 'src/background.ts')],
  bundle: false,
  outfile: path.join(__dirname, 'dist/background.js'),
  format: 'iife',
  platform: 'browser',
  target: ['chrome100'],
  logLevel: 'info',
});

// Build popup script
await esbuild.build({
  entryPoints: [path.join(__dirname, 'src/popup/popup.ts')],
  bundle: false,
  outfile: path.join(__dirname, 'src/popup/popup.js'),
  format: 'iife',
  platform: 'browser',
  target: ['chrome100'],
  logLevel: 'info',
});

console.log('[extension] Build complete.');
