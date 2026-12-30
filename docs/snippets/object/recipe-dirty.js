import { DXObject, toRaw } from 'dx-object-js';

// "You have unsaved changes": track which fields differ from what was loaded.
function trackForm(record) {
  const original = structuredClone(record);
  const dirty = new Set();
  const valueAt = (object, path) => path.reduce((value, key) => value?.[key], object);

  const form = DXObject(record, {
    skipUnchanged: true,
    onMutation: (path) => {
      const name = path.join('.');
      const current = valueAt(toRaw(form), path);
      if (JSON.stringify(current) === JSON.stringify(valueAt(original, path))) dirty.delete(name);
      else dirty.add(name);
    },
  });

  return { form, dirty };
}

const { form, dirty } = trackForm({ title: 'Hello', meta: { tags: ['a'] } });

form.title = 'Hello!';
form.meta.tags.push('b');
console.log(dirty);
// → Set(2) { 'title', 'meta.tags' }

form.title = 'Hello'; // back to the loaded value
console.log(dirty);
// → Set(1) { 'meta.tags' }
