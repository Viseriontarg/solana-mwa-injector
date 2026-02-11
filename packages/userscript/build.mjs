/**
 * Build script — wraps the core IIFE with Greasemonkey/Violentmonkey metadata
 * to produce an installable .user.js file.
 */

import { readFileSync, writeFileSync, mkdirSync } from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const coreBundle = path.join(__dirname, '..', 'core', 'dist', 'mwa-inject.iife.js');
const outDir = path.join(__dirname, 'dist');
const outFile = path.join(outDir, 'mwa-inject.user.js');

let payload;
try {
  payload = readFileSync(coreBundle, 'utf-8');
} catch {
  console.error('[userscript] ERROR: Core bundle not found. Run "npm run build:core" first.');
  process.exit(1);
}

const header = `// ==UserScript==
// @name         Solana MWA Injector
// @namespace    https://github.com/nicholasrq/solana-mwa-injector
// @version      1.0.0
// @description  Injects Solana Mobile Wallet Adapter (wallet-standard) into web pages for MWA testing
// @author       Solana MWA Injector Contributors
// @match        https://*/*
// @run-at       document-start
// @grant        none
// ==/UserScript==

`;

mkdirSync(outDir, { recursive: true });
writeFileSync(outFile, header + payload, 'utf-8');

const sizeKB = (Buffer.byteLength(header + payload) / 1024).toFixed(1);
console.log(`[userscript] Built ${outFile} (${sizeKB} KB)`);
