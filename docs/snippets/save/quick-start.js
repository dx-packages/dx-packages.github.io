import { PersistenceFlush, PersistenceForm, PersistenceFormSetFn } from 'dx-save-js';

// 1. Once per app: how do your forms report a change? A Proxy works anywhere.
PersistenceFormSetFn((onChange) => {
  const values = {};
  const form = new Proxy(values, {
    set(target, property, value) {
      onChange(property, value, form, form); // notify first…
      target[property] = value; //              …then apply
      return true;
    },
  });
  return { form, values };
});

// 2. Where does the data go? Anything with set() and save().
const article = {
  staged: {},
  set(property, value) {
    this.staged[property] = value;
  },
  async save() {
    console.log('PATCH /articles/42', this.staged);
    this.staged = {};
  },
};

// 3. Edit the form. That's all.
const { form, values } = PersistenceForm({ target: article });
Object.assign(values, { title: 'Hello', status: 'draft' }); // loading is not an edit

form.title = 'Hello w';
form.title = 'Hello wo';
form.title = 'Hello world'; // typing: only the final value is sent
form.status = 'review';

await PersistenceFlush(); // without this it saves by itself after 2 s of quiet
// → PATCH /articles/42 { title: 'Hello world', status: 'review' }
