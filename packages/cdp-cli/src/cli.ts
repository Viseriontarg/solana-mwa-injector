#!/usr/bin/env node
/**
 * mwa-inject CLI — Inject Solana MWA wallet-standard into Android Chrome
 * via Chrome DevTools Protocol over ADB.
 *
 * Usage:
 *   npx mwa-inject
 *   mwa-inject --port 9222 --serial <device-serial>
 */

import { Command } from 'commander';
import { readFileSync } from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { forwardDevToolsPort, listTabs, removeForward } from './adb.js';
import { injectIntoTab } from './cdp-client.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));

const program = new Command();

program
  .name('mwa-inject')
  .description('Inject Solana Mobile Wallet Adapter into Android Chrome tabs via CDP')
  .version('1.0.0')
  .option('-p, --port <port>', 'Local TCP port for ADB forwarding', '9222')
  .option('-s, --serial <serial>', 'ADB device serial (if multiple devices connected)')
  .option('--payload <path>', 'Path to custom IIFE payload')
  .action(async (opts) => {
    const port = parseInt(opts.port, 10);
    const serial: string | undefined = opts.serial;

    // Load payload
    let payload: string;
    if (opts.payload) {
      payload = readFileSync(opts.payload, 'utf-8');
    } else {
      // Use the core bundle from the monorepo
      const defaultPath = path.join(__dirname, '..', '..', 'core', 'dist', 'mwa-inject.iife.js');
      try {
        payload = readFileSync(defaultPath, 'utf-8');
      } catch {
        console.error(
          'Could not find core payload. Either:\n' +
          '  1. Run "npm run build:core" first, or\n' +
          '  2. Pass --payload <path> to a custom IIFE bundle'
        );
        process.exit(1);
      }
    }

    console.log('Solana MWA Injector — CDP Mode');
    console.log('================================');

    // Step 1: ADB port-forward
    console.log(`\n[1/3] Forwarding port ${port} via ADB...`);
    try {
      forwardDevToolsPort(port, serial);
      console.log(`  [ok] Forwarding tcp:${port} → chrome_devtools_remote`);
    } catch (err: any) {
      console.error(err.message);
      process.exit(1);
    }

    // Step 2: Discover tabs
    console.log('\n[2/3] Discovering Chrome tabs...');
    let tabs;
    try {
      tabs = await listTabs(port);
    } catch (err: any) {
      console.error(`  Failed to list tabs: ${err.message}`);
      console.error('  Make sure Chrome is running on the Android device.');
      removeForward(port, serial);
      process.exit(1);
    }

    if (tabs.length === 0) {
      console.log('  No inspectable tabs found. Open a tab in Chrome and try again.');
      removeForward(port, serial);
      process.exit(0);
    }

    console.log(`  Found ${tabs.length} tab(s):`);
    tabs.forEach((t) => console.log(`    - ${t.title} (${t.url})`));

    // Step 3: Inject into each tab
    console.log('\n[3/3] Injecting MWA wallet...');
    const results = await Promise.allSettled(
      tabs.map((tab) => injectIntoTab(tab.webSocketDebuggerUrl, payload, tab.title))
    );

    const succeeded = results.filter((r) => r.status === 'fulfilled').length;
    const failed = results.filter((r) => r.status === 'rejected').length;

    console.log(`\nDone: ${succeeded} tab(s) injected, ${failed} failed.`);

    if (succeeded > 0) {
      console.log('\nKeeping connections alive for persistent injection.');
      console.log('New navigations will automatically receive the MWA wallet.');
      console.log('Press Ctrl+C to stop.\n');

      process.on('SIGINT', () => {
        console.log('\nCleaning up...');
        removeForward(port, serial);
        process.exit(0);
      });
    } else {
      removeForward(port, serial);
      process.exit(1);
    }
  });

program.parse();
