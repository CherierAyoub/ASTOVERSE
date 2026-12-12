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
await fs.cp(path.join(root, 'organizer-console', 'dist'), path.join(publicDir, 'app-ui'), { recursive: true });

console.log('Prepared participant and organizer static assets for Vercel.');
