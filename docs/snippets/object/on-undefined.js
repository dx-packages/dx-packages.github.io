import { DXObject } from 'dx-object-js';

// Decide what a missing property reads as. Return undefined to get a ghost.
const config = DXObject({ theme: {} }, {
  onUndefined: (path) => {
    if (path.join('.') === 'theme.color') return 'blue'; // a default value
    if (path[0] === 'legacy') return null; // no ghost, fails like plain JavaScript
    return undefined;
  },
});

console.log(config.theme.color, config.legacy);
// → blue null

config.user.name = 'Ana'; // other paths still vivify
console.log(config.user.name);
// → Ana
