// Runs one example with the real libraries (the same code as in vendor/).
import * as bind from 'dx-bind-js';
import * as central from 'dx-central-js';
import * as data from 'dx-data-js';
import * as object from 'dx-object-js';
import * as save from 'dx-save-js';
import { formatArgs } from '../lib/format.js';
import { rewriteImports } from '../lib/rewrite-imports.js';

const modules = {
  'dx-bind-js': bind,
  'dx-central-js': central,
  'dx-data-js': data,
  'dx-object-js': object,
  'dx-save-js': save,
};

const missing = (name) => {
  throw new Error(`The playground only has the DX libraries, so "${name}" can't be imported here.`);
};

const send = (level, args) => self.postMessage({ type: 'log', level, text: formatArgs(args) });
for (const level of ['log', 'info', 'warn', 'error', 'debug']) {
  console[level] = (...args) => send(level, args);
}

self.addEventListener('unhandledrejection', (event) => {
  event.preventDefault();
  send('error', [`Uncaught (in promise) ${describe(event.reason)}`]);
});

self.onmessage = async ({ data: { code } }) => {
  try {
    const AsyncFunction = Object.getPrototypeOf(async () => {}).constructor;
    // Modules are strict: the examples must behave the same here.
    const body = `'use strict';\n${rewriteImports(code)}`;
    await new AsyncFunction('__modules', '__missing', body)(modules, missing);
  } catch (error) {
    send('error', [describe(error)]);
  }
  self.postMessage({ type: 'done' });
};

function describe(error) {
  return error instanceof Error ? `${error.name}: ${error.message}` : formatArgs([error]);
}
