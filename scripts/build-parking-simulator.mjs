#!/usr/bin/env node
/** Build the independently deployable game at /parking-simulator/. */
import { build } from 'vite';
import react from '@vitejs/plugin-react-swc';
import { fileURLToPath } from 'node:url';
import { dirname, resolve, basename } from 'node:path';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const outDir = resolve(root, process.argv[2] || 'public_html/parking-simulator');
if (basename(outDir) !== 'parking-simulator') throw new Error('The output directory must be named parking-simulator.');
await build({
  configFile: false,
  root: resolve(root, 'src/parking-app'),
  base: '/parking-simulator/',
  publicDir: false,
  plugins: [react()],
  resolve: { alias: { '@': resolve(root, 'src') } },
  build: { outDir, emptyOutDir: true, sourcemap: false },
});
