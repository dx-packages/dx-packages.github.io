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

// Once per app: where do files go? Return what your database should store.
PersistenceInternalHandlerSet('Upload', async (fileName, blob) => {
  console.log('upload', fileName, blob.size, 'bytes');
  return { url: `/files/${fileName}` }; // e.g. after a fetch() with FormData
});

const profile = {
  staged: {},
  set(property, value) {
    this.staged[property] = value;
  },
  async save() {
    console.log('save', this.staged);
    this.staged = {};
  },
  revert() {},
};

const { form, values } = PersistenceForm({
  target: profile,
  images: { properties: ['avatar'] }, // these properties hold files
});

// A Blob, a File, { files: input.files } or { format, webPath } all work.
form.avatar = new Blob(['fake image bytes'], { type: 'image/png' });
await PersistenceFlush();
// → upload avatar.png 16 bytes
// → save { avatar: { url: '/files/avatar.png' } }

form.avatar = null; // removes it, without uploading anything
await PersistenceFlush();
// → save { avatar: null }
console.log(values.avatar);
// → null
