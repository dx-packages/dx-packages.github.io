// Prints values the way Node's console does, without depending on Node. The playground
// and the test suite share it, so every "// →" comment in the docs is exactly what you
// see when you press Run.

const MAX_DEPTH = 5;
const IDENTIFIER = /^[A-Za-z_$][\w$]*$/;

/** Formats the arguments of a console call. */
export function formatArgs(args) {
  return args.map((arg) => (typeof arg === 'string' ? arg : format(arg))).join(' ');
}

export function format(value, depth = 0, seen = new Set()) {
  if (value === null) return 'null';
  switch (typeof value) {
    case 'string':
      return quote(value);
    case 'number':
      return Object.is(value, -0) ? '-0' : String(value);
    case 'bigint':
      return `${value}n`;
    case 'boolean':
    case 'undefined':
      return String(value);
    case 'symbol':
      return value.toString();
  }
  if (seen.has(value)) return '[Circular]';

  const tag = Object.prototype.toString.call(value).slice(8, -1);
  if (tag === 'Date') return Number.isNaN(value.getTime()) ? 'Invalid Date' : value.toISOString();
  if (tag === 'RegExp') return String(value);
  if (tag === 'Error' || value instanceof Error) return `${value.name}: ${value.message}`;
  if (tag === 'Promise') return 'Promise';
  if (typeof Blob === 'function' && value instanceof Blob) {
    return `Blob { size: ${value.size}, type: ${quote(value.type)} }`;
  }

  seen.add(value);
  const result = formatObject(value, tag, depth, seen);
  seen.delete(value);
  return result;
}

function formatObject(value, tag, depth, seen) {
  if (typeof value === 'function') {
    const label = functionLabel(value);
    const keys = enumerableKeys(value);
    if (!keys.length || depth > MAX_DEPTH) return label;
    return `${label} ${braces(keys.map((key) => entry(value, key, depth, seen)))}`;
  }
  if (depth > MAX_DEPTH) return Array.isArray(value) ? '[Array]' : '[Object]';
  if (Array.isArray(value)) return formatArray(value, depth, seen);

  if (tag === 'Map') {
    const items = [...value].map(([k, v]) => `${format(k, depth + 1, seen)} => ${format(v, depth + 1, seen)}`);
    return `Map(${value.size}) ${braces(items)}`;
  }
  if (tag === 'Set') {
    return `Set(${value.size}) ${braces([...value].map((item) => format(item, depth + 1, seen)))}`;
  }

  const prototype = Object.getPrototypeOf(value);
  const isInstance = prototype !== null && Object.getPrototypeOf(prototype) !== null;
  const name = isInstance ? `${prototype.constructor?.name || 'Object'} ` : '';
  return name + braces(enumerableKeys(value).map((key) => entry(value, key, depth, seen)));
}

function formatArray(array, depth, seen) {
  const items = [];
  let empty = 0;
  const flushEmpty = () => {
    if (empty) items.push(`<${empty} empty item${empty > 1 ? 's' : ''}>`);
    empty = 0;
  };
  for (let index = 0; index < array.length; index++) {
    if (!(index in array)) {
      empty++;
      continue;
    }
    flushEmpty();
    items.push(format(array[index], depth + 1, seen));
  }
  flushEmpty();
  return items.length ? `[ ${items.join(', ')} ]` : '[]';
}

// Read through the descriptor: on DX Object proxies that gives the stored value,
// so printing never creates anything.
function entry(object, key, depth, seen) {
  const descriptor = Object.getOwnPropertyDescriptor(object, key);
  let text;
  if (descriptor && !('value' in descriptor)) {
    text = descriptor.get && descriptor.set ? '[Getter/Setter]' : descriptor.get ? '[Getter]' : '[Setter]';
  } else {
    text = format(descriptor ? descriptor.value : object[key], depth + 1, seen);
  }
  return `${formatKey(key)}: ${text}`;
}

function enumerableKeys(object) {
  return Reflect.ownKeys(object).filter((key) => Object.getOwnPropertyDescriptor(object, key)?.enumerable);
}

function functionLabel(fn) {
  let source = '';
  try {
    source = Function.prototype.toString.call(fn);
  } catch {
    // A function proxy that refuses to be read is still a function.
  }
  const name = fn.name;
  if (/^class\b/.test(source)) return `[class ${name || '(anonymous)'}]`;
  return name ? `[Function: ${name}]` : '[Function (anonymous)]';
}

function formatKey(key) {
  if (typeof key === 'symbol') return `[${key.toString()}]`;
  return IDENTIFIER.test(key) ? key : quote(key);
}

function quote(text) {
  const mark = !text.includes("'") ? "'" : !text.includes('"') ? '"' : '`';
  const escaped = text
    .replace(/\\/g, '\\\\')
    .replace(/\n/g, '\\n')
    .replace(/\r/g, '\\r')
    .replace(/\t/g, '\\t');
  return mark + escaped + mark;
}

const braces = (items) => (items.length ? `{ ${items.join(', ')} }` : '{}');
