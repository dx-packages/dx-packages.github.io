import {
  PersistenceFlush,
  PersistenceForm,
  PersistenceFormSetFn,
  PersistenceInternalHandlerSet,
} from 'dx-save-js';

PersistenceFormSetFn((onChange) => {
  const values = {};
  const form = new Proxy(values, {
    set(target, property, value) {
      onChange(property, value, form, form);
      target[property] = value;
      return true;
    },
  });
  return { form, values };
});

PersistenceInternalHandlerSet('Upload', async (fileName, blob) => {
  console.log('upload', fileName, blob.size, 'bytes');
  return { name: fileName };
});

const profile = {
  set: (property, value) => console.log('set', property, value),
  async save() {},
  revert() {},
};

const { form, values } = PersistenceForm({ target: profile, images: { properties: ['photo'] } });

// A web URL (a camera plugin, an image picker…) is fetched, then uploaded.
// Here a data: URL stands in for it.
form.photo = { format: 'png', webPath: 'data:image/png;base64,iVBORw0KGgo=' };
await PersistenceFlush();
// → upload photo.png 8 bytes
// → set photo { name: 'photo.png' }

// The database got the uploaded file; the screen keeps showing the picture.
console.log(values.photo);
// → { url: 'data:image/png;base64,iVBORw0KGgo=' }
