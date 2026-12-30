import { DXObject, toRaw } from 'dx-object-js';

const FORBIDDEN = new Set(['__proto__', 'constructor', 'prototype']);

// "address.city" or "phones.0.number" → the matching place in the object.
function setField(form, name, value) {
  const keys = name.split('.');
  // Names come from outside: refuse the keys that lead to prototypes.
  if (keys.some((key) => FORBIDDEN.has(key))) return;
  let node = form;
  for (const key of keys.slice(0, -1)) node = node[key];
  node[keys.at(-1)] = value;
}

const form = DXObject({});

// In a page, on every input event:
//   setField(form, event.target.name, event.target.value);
setField(form, 'name', 'Ana');
setField(form, 'address.city', 'Madrid');
setField(form, 'phones.0.number', '+34 600 000 000');
setField(form, 'constructor.prototype.admin', 'yes'); // ignored

console.log(toRaw(form));
// → { name: 'Ana', address: { city: 'Madrid' }, phones: [ { number: '+34 600 000 000' } ] }
