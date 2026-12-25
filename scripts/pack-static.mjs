// Pack only the deployable files into public/ (dipakai oleh `npm run vercel-build`).
// Folder src/ dan scripts/ tidak ikut ter-publish ke hosting.
import { cp, mkdir, rm } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const out = path.join(root, 'public');
const pages = ['index.html', 'works.html', 'stack.html', 'process.html', '404.html'];

await rm(out, { recursive: true, force: true });
await mkdir(out, { recursive: true });
for (const page of pages) {
  await cp(path.join(root, page), path.join(out, page));
}
await cp(path.join(root, 'assets'), path.join(out, 'assets'), { recursive: true });
console.log(`Packed ${pages.length} pages + assets/ into public/`);
