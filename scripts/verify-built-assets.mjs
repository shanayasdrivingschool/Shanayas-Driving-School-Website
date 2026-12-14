import { readdir, readFile, access } from 'node:fs/promises';
import path from 'node:path';
import { init, parse } from 'es-module-lexer';

const root = path.resolve(process.argv[2] || 'public_html');
const assets = path.join(root, 'assets');
await init;
const errors = [];
let checked = 0;
for (const name of await readdir(assets)) {
  if (!name.endsWith('.js')) continue;
  const file = path.join(assets, name);
  const code = await readFile(file, 'utf8');
  const [imports] = parse(code);
  const references = new Set(imports.map(item => item.n).filter(Boolean));
  // Vite also lists lazy imports in its preload dependency array.
  for (const match of code.matchAll(/["'](assets\/[^"']+\.(?:js|css))["']/g)) references.add('/' + match[1]);
  for (const specifier of references) {
    if (!specifier.startsWith('.') && !specifier.startsWith('/')) continue;
    const clean = specifier.split(/[?#]/)[0];
    const target = clean.startsWith('/') ? path.join(root, clean) : path.resolve(path.dirname(file), clean);
    checked++;
    try { await access(target); } catch { errors.push(`${name} → ${specifier}`); }
  }
}
if (errors.length) {
  console.error(`Missing built assets (${errors.length} references):\n${errors.join('\n')}`);
  process.exitCode = 1;
} else {
  console.log(`Verified ${checked} built module and preload references.`);
}
