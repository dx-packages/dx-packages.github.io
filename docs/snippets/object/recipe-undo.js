import { DXObject, toRaw } from 'dx-object-js';

function withUndo(initial) {
  const data = structuredClone(initial);
  const history = [structuredClone(data)];

  const state = DXObject(data, {
    // After every change, keep a copy of how things are now.
    onMutation: () => history.push(structuredClone(toRaw(state))),
  });

  function undo() {
    if (history.length < 2) return;
    history.pop();
    const previous = structuredClone(history.at(-1));
    // Restore on the raw object, so undoing is not recorded as a new change.
    for (const key of Object.keys(data)) delete data[key];
    Object.assign(data, previous);
  }

  return { state, undo };
}

const { state, undo } = withUndo({ title: 'Draft' });

state.title = 'Final';
state.meta.tags.push('release');
console.log(JSON.stringify(state));
// → {"title":"Final","meta":{"tags":["release"]}}

undo();
console.log(JSON.stringify(state));
// → {"title":"Final"}
undo();
console.log(JSON.stringify(state));
// → {"title":"Draft"}
