// Runs one example and prints what it logged, as JSON, on the last line of stdout.
// With --playground, it runs it the way the browser playground does.
import { writeSync } from 'node:fs';
import { readFile } from 'node:fs/promises';
import { pathToFileURL } from 'node:url';
import { formatArgs } from '../docs/.vitepress/theme/lib/format.js';
import { rewriteImports } from '../docs/.vitepress/theme/lib/rewrite-imports.js';

const [file, mode] = process.argv.slice(2);
const output = [];
for (const [method, level] of [['log', 'log'], ['info', 'log'], ['debug', 'log'], ['warn', 'warn'], ['error', 'error']]) {
  console[method] = (...args) => output.push({ level, text: formatArgs(args) });
}
process.on('exit', () => writeSync(1, `\n__OUTPUT__${JSON.stringify(output)}`));

const fail = (error) => {
  process.stderr.write(`${error?.stack ?? error}\n`);
  process.exitCode = 1;
};
process.on('uncaughtException', fail);
process.on('unhandledRejection', fail);

try {
  if (mode === '--playground') {
    const names = ['dx-bind-js', 'dx-central-js', 'dx-data-js', 'dx-object-js', 'dx-save-js'];
    const modules = Object.fromEntries(await Promise.all(names.map(async (name) => [name, await import(name)])));
    const missing = (name) => {
      throw new Error(`not available in the playground: ${name}`);
    };
    const AsyncFunction = Object.getPrototypeOf(async () => {}).constructor;
    const code = rewriteImports(await readFile(file, 'utf8'));
    await new AsyncFunction('__modules', '__missing', `'use strict';\n${code}`)(modules, missing);
  } else {
    await import(pathToFileURL(file).href);
  }
} catch (error) {
  fail(error);
}
