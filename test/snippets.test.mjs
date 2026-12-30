// Every example in the docs is run, and every "// →", "// ⚠" and "// ✖" comment in it
// is compared, in order, with what it really prints (log, warning and error).
import assert from 'node:assert/strict';
import { execFile } from 'node:child_process';
import { readdirSync, readFileSync } from 'node:fs';
import { join, relative, sep } from 'node:path';
import { describe, test } from 'node:test';
import { fileURLToPath } from 'node:url';

const root = fileURLToPath(new URL('..', import.meta.url));
const snippets = join(root, 'docs', 'snippets');
const LEVELS = { '→': 'log', '⚠': 'warn', '✖': 'error' };

const files = readdirSync(snippets, { recursive: true })
  .filter((file) => file.endsWith('.js'))
  .map((file) => join(snippets, file));

const expectedOutput = (source) =>
  [...source.matchAll(/\/\/ (→|⚠|✖)(?: (.*))?$/gm)].map(([, mark, text = '']) => ({
    level: LEVELS[mark],
    text: text.trimEnd(),
  }));

// Examples that import a framework can't run in the playground.
const runsInPlayground = (source) => ![...source.matchAll(/from '([^']+)'/g)].some(([, from]) => !/^dx-/.test(from));

function run(file, mode = '') {
  return new Promise((resolve) => {
    execFile(
      process.execPath,
      ['--import', './test/resolve-libs.mjs', './test/run-snippet.mjs', file, mode],
      { cwd: root, timeout: 20_000 },
      (error, stdout, stderr) => {
        const marker = stdout.lastIndexOf('__OUTPUT__');
        resolve({
          output: marker === -1 ? null : JSON.parse(stdout.slice(marker + '__OUTPUT__'.length)),
          failure: error ? stderr || error.message : '',
        });
      },
    );
  });
}

describe('examples', { concurrency: 8 }, () => {
  for (const file of files) {
    const name = relative(snippets, file).split(sep).join('/');
    const source = readFileSync(file, 'utf8').replace(/\r\n/g, '\n');

    test(name, async () => {
      const { output, failure } = await run(file);
      assert.equal(failure, '', failure);
      assert.deepEqual(output, expectedOutput(source));
    });

    if (runsInPlayground(source)) {
      test(`${name} (in the playground)`, async () => {
        const { output, failure } = await run(file, '--playground');
        assert.equal(failure, '', failure);
        assert.deepEqual(output, expectedOutput(source));
      });
    }
  }
});
