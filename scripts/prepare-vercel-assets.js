import fs from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const publicDir = path.join(root, 'public');

await fs.rm(publicDir, { recursive: true, force: true });
await fs.mkdir(publicDir, { recursive: true });

for (const directory of ['css', 'js', 'assets']) {
  await fs.cp(path.join(root, directory), path.join(publicDir, directory), { recursive: true });
}

await fs.copyFile(path.join(root, 'index.html'), path.join(publicDir, 'index.html'));

console.log('Prepared participant site static assets for Vercel.');
