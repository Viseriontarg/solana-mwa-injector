import * as esbuild from 'esbuild';
import { readFileSync } from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));

const sharedConfig = {
  entryPoints: [path.join(__dirname, 'src/inject-payload.ts')],
  bundle: true,
  format: 'iife',
  platform: 'browser',
  target: ['chrome100', 'firefox100'],
  alias: {
    'stream': path.join(__dirname, 'src/shims/empty.ts'),
  },
  define: {
    'process.env.NODE_ENV': '"production"',
    'global': 'globalThis',
  },
  logLevel: 'info',
};

// Readable build
await esbuild.build({
  ...sharedConfig,
  outfile: path.join(__dirname, 'dist/mwa-inject.iife.js'),
  minify: false,
});

// Minified build
await esbuild.build({
  ...sharedConfig,
  outfile: path.join(__dirname, 'dist/mwa-inject.iife.min.js'),
  minify: true,
});

console.log('[core] Build complete: dist/mwa-inject.iife.js, dist/mwa-inject.iife.min.js');
