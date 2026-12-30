// #region imports
import { Bind, Registry } from 'dx-bind-js';
import { $Settings } from 'dx-central-js';
import DATAX from 'dx-data-js';
import { DXObject, toRaw } from 'dx-object-js';
import {
  PersistenceFlush,
  PersistenceReactive,
  PersistenceReactiveSetFn,
  PersistenceReactiveSetSource,
} from 'dx-save-js';
// #endregion imports

// #region settings
// One locked source of truth, filled once at startup.
$Settings({ api: 'https://api.example.com', autosaveDelay: 800 });
// #endregion settings

// #region services
// Services are registered once and bound where they are needed.
let online = true;
Registry({
  service: {
    http: {
      patch: async (url, body) => {
        if (!online) throw new Error('offline');
        console.log('PATCH', url, JSON.stringify(body));
      },
    },
    clock: { today: () => '2027-03-14' },
  },
});

const { service } = Bind({}, { namespaces: ['service'] });
// #endregion services

// #region state
// The state the screen reads.
DATAX.task = { id: 42, title: 'Ship it', done: false };

// Tell DX Save how to hear about changes: DX Data reports them before applying them.
PersistenceReactiveSetFn((name, callback) => {
  DATAX.on(name, function (property, value, proxy) {
    return callback.call(proxy, property, value);
  });
  return () => DATAX.off(name);
});
// #endregion state

// #region target
// Where a task is saved: one target per task.
const targets = new WeakMap();
function targetFor(task) {
  if (!targets.has(task)) {
    let changes = {};
    targets.set(task, {
      set: (field, value) => (changes[field] = value),
      save: async () => {
        await service.http.patch(`${$Settings.api}/tasks/${task.id}`, changes);
        changes = {};
      },
      revert: () => (changes = {}),
    });
  }
  return targets.get(task);
}
PersistenceReactiveSetSource({ task: targetFor });
// #endregion target

// #region history
// A history grouped by day, with no "if (!history[day])" anywhere.
const history = DXObject({});

PersistenceReactive(
  'task',
  { title: (title) => title.trim() }, // clean up before saving
  {
    updated(saved, intents) {
      for (const field of saved) {
        const { previousValue: from, value: to } = intents[field];
        history[service.clock.today()].push({ field, from, to });
      }
    },
    notUpdated: (failed) => console.log('could not save', failed),
  },
  $Settings.autosaveDelay,
);
// #endregion history

// #region run
// The UI only assigns values. Everything else follows.
DATAX.task.title = '  Ship the docs  ';
DATAX.task.done = true;
await PersistenceFlush();
// → PATCH https://api.example.com/tasks/42 {"title":"Ship the docs","done":true}

console.log(DATAX.task.title);
// → Ship the docs
for (const entry of toRaw(history['2027-03-14'])) console.log(entry);
// → { field: 'title', from: 'Ship it', to: 'Ship the docs' }
// → { field: 'done', from: false, to: true }

// The network goes down: the screen goes back to the truth.
online = false;
DATAX.task.done = false;
await PersistenceFlush();
// ✖ DX Save: persistence save error: offline
// ⚠ DX Save: values NOT updated: [ 'done' ]
// → could not save [ 'done' ]
console.log(DATAX.task.done);
// → true
// #endregion run
