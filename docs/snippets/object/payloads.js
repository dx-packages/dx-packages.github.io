import { DXObject } from 'dx-object-js';

const list = DXObject({ tags: ['js', 'proxy'] }, {
  onMutation: (path, payload) => console.log(path.join('.'), payload),
});

// Assignment: the new value.
list.title = 'DX';
// → title DX

// Mutator method: what was called, with what, and what it returned.
list.tags.push('dx');
// → tags { method: 'push', args: [ 'dx' ], result: 3 }
list.tags.splice(0, 1);
// → tags { method: 'splice', args: [ 0, 1 ], result: [ 'js' ] }

// Deletion: the only case that also gives you the previous value.
delete list.title;
// → title { property: 'title', value: 'DX' }
