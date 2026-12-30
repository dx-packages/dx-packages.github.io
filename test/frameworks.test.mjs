// Compiles the .vue and .jsx recipes of the docs, mounts them in a fake DOM and
// types into them, so the framework examples can't silently stop working.
import assert from 'node:assert/strict';
import { mkdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { after, test } from 'node:test';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { transform } from 'esbuild';
import { JSDOM } from 'jsdom';
import { compileScript, parse } from 'vue/compiler-sfc';
import './resolve-libs.mjs';

const dom = new JSDOM('<!doctype html><body></body>', { url: 'http://localhost/' });
for (const key of ['window', 'document', 'Document', 'Node', 'Element', 'HTMLElement', 'SVGElement', 'MathMLElement', 'ShadowRoot']) {
  if (dom.window[key]) globalThis[key] = dom.window[key];
}
globalThis.IS_REACT_ACT_ENVIRONMENT = true;

const { PersistenceFlush } = await import('dx-save-js');

const snippet = (name) =>
  readFileSync(new URL(`../docs/snippets/frameworks/${name}`, import.meta.url), 'utf8');

const out = fileURLToPath(new URL('./.tmp/', import.meta.url));
mkdirSync(out, { recursive: true });
after(() => rmSync(out, { recursive: true, force: true }));

async function load(file, code) {
  const path = `${out}${file}.mjs`;
  writeFileSync(path, code);
  return import(pathToFileURL(path).href);
}

const jsx = async (name) =>
  (await transform(snippet(name), { loader: 'jsx', jsx: 'automatic' })).code;

// A record that remembers what it was asked to save, and can be told to fail.
function fakeRecord() {
  const record = { saved: [], staged: {}, fail: false };
  record.set = (property, value) => (record.staged[property] = value);
  record.save = async () => {
    const body = record.staged;
    record.staged = {};
    if (record.fail) throw new Error('offline');
    record.saved.push(body);
  };
  record.revert = () => (record.staged = {});
  return record;
}

const quiet = async (run) => {
  const { warn, error } = console;
  console.warn = console.error = () => {};
  try {
    await run();
  } finally {
    Object.assign(console, { warn, error });
  }
};

test('CityField.vue writes through DX Object and Vue sees it', async () => {
  const { descriptor } = parse(snippet('CityField.vue'), { filename: 'CityField.vue' });
  const { content } = compileScript(descriptor, { id: 'city', inlineTemplate: true });
  const { default: CityField } = await load('CityField', content);
  const { createApp, nextTick } = await import('vue');

  const host = document.createElement('div');
  createApp(CityField).mount(host);
  const [input, text] = [host.querySelector('input'), host.querySelector('p')];
  assert.equal(input.value, '');
  assert.equal(text.textContent, 'No city yet');

  for (const city of ['Madrid', 'Sevilla']) {
    input.value = city;
    input.dispatchEvent(new dom.window.Event('input'));
    await nextTick();
    assert.equal(text.textContent, city);
  }
});

test('AutosaveForm.vue saves what is typed and undoes what fails', async () => {
  const { descriptor } = parse(snippet('AutosaveForm.vue'), { filename: 'AutosaveForm.vue' });
  const { content } = compileScript(descriptor, { id: 'autosave', inlineTemplate: true });
  const { default: component } = await load('AutosaveFormVue', content);
  const { createApp, nextTick } = await import('vue');

  const record = fakeRecord();
  const root = document.body.appendChild(document.createElement('div'));
  const app = createApp(component, { record, initial: { title: 'Saved title' } });
  app.mount(root);

  const input = root.querySelector('input');
  const status = root.querySelector('small');
  const type = async (value) => {
    input.value = value;
    input.dispatchEvent(new window.Event('input'));
    await nextTick();
  };

  assert.equal(input.value, 'Saved title');
  await type('New');
  await type('New title');
  await PersistenceFlush();
  await nextTick();
  assert.deepEqual(record.saved, [{ title: 'New title' }]);
  assert.equal(status.textContent, 'Saved');

  record.fail = true;
  await type('Lost title');
  await quiet(() => PersistenceFlush());
  await nextTick();
  assert.equal(input.value, 'New title');
  assert.equal(status.textContent, "Couldn't save");
  app.unmount();
});

// React reads the value through its own tracker: set it the way the browser does.
const nativeValue = () =>
  Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype, 'value').set;

test('AutosaveForm.jsx saves what is typed and undoes what fails', async () => {
  const { AutosaveForm } = await load('AutosaveFormReact', await jsx('AutosaveForm.jsx'));
  const { createElement, act } = await import('react');
  const { createRoot } = await import('react-dom/client');

  const record = fakeRecord();
  const container = document.body.appendChild(document.createElement('div'));
  const root = createRoot(container);
  await act(async () => root.render(createElement(AutosaveForm, { record, initial: { title: 'Saved title' } })));

  const input = container.querySelector('input');
  const status = container.querySelector('small');
  const type = async (value) =>
    act(async () => {
      nativeValue().call(input, value);
      input.dispatchEvent(new window.Event('input', { bubbles: true }));
    });

  assert.equal(input.value, 'Saved title');
  await type('New title');
  assert.equal(input.value, 'New title');
  await act(() => PersistenceFlush());
  assert.deepEqual(record.saved, [{ title: 'New title' }]);
  assert.equal(status.textContent, 'Saved');

  record.fail = true;
  await type('Lost title');
  await quiet(() => act(() => PersistenceFlush()));
  assert.equal(input.value, 'New title');
  assert.equal(status.textContent, "Couldn't save");
  await act(async () => root.unmount());
});

test('datax-react.jsx re-renders on a change inside the object', async () => {
  const { CartButton } = await load('DataxReact', await jsx('datax-react.jsx'));
  const { createElement, act } = await import('react');
  const { createRoot } = await import('react-dom/client');

  const container = document.body.appendChild(document.createElement('div'));
  const root = createRoot(container);
  await act(async () => root.render(createElement(CartButton)));
  const button = container.querySelector('button');
  assert.equal(button.textContent, 'Cart (0)');
  await act(async () => button.click());
  await act(async () => button.click());
  assert.equal(button.textContent, 'Cart (2)');
  await act(async () => root.unmount());
});
