// The two languages must not drift apart, and every Run button must lead somewhere.
import assert from 'node:assert/strict';
import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { join, sep } from 'node:path';
import { test } from 'node:test';
import { fileURLToPath } from 'node:url';
import { PLAYGROUND_EXAMPLES } from '../docs/.vitepress/theme/lib/examples.js';

const docs = fileURLToPath(new URL('../docs/', import.meta.url));
const pages = readdirSync(docs, { recursive: true })
  .map((file) => file.split(sep).join('/'))
  .filter((file) => file.endsWith('.md') && !/^(\.vitepress|snippets|public)\//.test(file))
  .sort();
const english = pages.filter((page) => !page.startsWith('es/'));
const read = (page) => readFileSync(join(docs, page), 'utf8');

test('every page exists in both languages', () => {
  const spanish = pages.filter((page) => page.startsWith('es/')).map((page) => page.slice(3));
  assert.deepEqual(spanish, english);
});

test('both languages show the same examples', () => {
  const examples = (page) => [...read(page).matchAll(/<<< @\/(\S+)|<RunExample id="([^"]+)"/g)].map((match) => match[1] ?? match[2]);
  for (const page of english) assert.deepEqual(examples(`es/${page}`), examples(page), `es/${page}`);
});

test('every Run button has an example the playground can open', () => {
  const listed = new Set(Object.values(PLAYGROUND_EXAMPLES).flat().map(([id]) => id));
  for (const page of pages) {
    for (const [, id] of read(page).matchAll(/<RunExample id="([^"]+)"/g)) {
      assert.ok(existsSync(join(docs, 'snippets', `${id}.js`)), `${page}: there is no snippet "${id}"`);
      assert.ok(listed.has(id), `${page}: "${id}" is missing from PLAYGROUND_EXAMPLES`);
    }
  }
});

test('the playground only offers examples it can run', () => {
  for (const [id] of Object.values(PLAYGROUND_EXAMPLES).flat()) {
    const code = readFileSync(join(docs, 'snippets', `${id}.js`), 'utf8');
    for (const [, from] of code.matchAll(/from '([^']+)'/g)) assert.match(from, /^dx-/, `${id} imports "${from}"`);
  }
});
