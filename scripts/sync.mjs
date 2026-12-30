// Copies the files the site needs from each library folder into vendor/, so the site
// builds on its own (CI, hosting) and documents exactly the code it ships.
//
// The libraries are looked for in ../dx-libs and next to this folder; set DX_LIBS_DIR to
// point elsewhere.
import { existsSync } from 'node:fs';
import { mkdir, readFile, writeFile } from 'node:fs/promises';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const LIBRARIES = ['dx-object-js', 'dx-save-js', 'dx-central-js', 'dx-bind-js', 'dx-data-js'];

const places = process.env.DX_LIBS_DIR ? [process.env.DX_LIBS_DIR] : ['../dx-libs', '..'];
const folders = places.map((place) => resolve(root, place));
const librariesRoot = folders.find((folder) => existsSync(join(folder, LIBRARIES[0]))) ?? folders[0];
const FILES = ['index.js', 'index.d.ts', 'package.json', 'CHANGELOG.md', 'README.md', 'LICENSE'];

const readText = async (path) => (await readFile(path, 'utf8')).replace(/\r\n/g, '\n');

for (const name of LIBRARIES) {
  const from = join(librariesRoot, name);
  const to = join(root, 'vendor', name);

  if (!existsSync(join(from, 'package.json'))) {
    if (!existsSync(join(to, 'package.json'))) {
      throw new Error(`${name}: not found in ${librariesRoot} and there is no vendor/ copy.`);
    }
    console.log(`${name}: library folder not found, keeping the vendor/ copy`);
    continue;
  }

  await mkdir(to, { recursive: true });
  let changed = 0;
  for (const file of FILES) {
    if (!existsSync(join(from, file))) continue;
    const content = await readText(join(from, file));
    const target = join(to, file);
    // Only touched when it differs, so the dev server is not reloaded for nothing.
    if (!existsSync(target) || (await readText(target)) !== content) {
      await writeFile(target, content);
      changed++;
    }
  }
  const { version } = JSON.parse(await readText(join(to, 'package.json')));
  console.log(`${name}@${version}: ${changed ? `${changed} file(s) updated` : 'up to date'}`);
}
