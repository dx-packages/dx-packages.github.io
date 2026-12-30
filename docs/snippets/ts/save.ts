import {
  PersistenceForm,
  PersistenceFormSetFn,
  type PersistenceMotor,
  type SaveIntents,
} from 'dx-save-js';

interface Profile {
  name: string;
  age: number;
}

// The compiler checks that your target has what the engine needs.
class ProfileTarget implements PersistenceMotor {
  private changes: Record<string, unknown> = {};

  set(property: string, value: unknown) {
    this.changes[property] = value;
  }

  async save() {
    const body = JSON.stringify(this.changes);
    this.changes = {};
    const response = await fetch('/api/profile', { method: 'PATCH', body });
    if (!response.ok) throw new Error(`HTTP ${response.status}`);
  }

  revert() {
    this.changes = {};
  }
}

PersistenceFormSetFn((onChange) => {
  const values: Record<string | symbol, unknown> = {};
  const form = new Proxy(values, {
    set(target, property, value) {
      onChange(property, value, form, form);
      target[property] = value;
      return true;
    },
  });
  return form;
});

const form = PersistenceForm<Profile>(
  { target: new ProfileTarget(), age: (value) => Number(value) },
  {
    updated(saved: string[], intents: SaveIntents) {
      console.log(saved, intents.name?.value);
    },
  },
);

form.name = 'Ana';
