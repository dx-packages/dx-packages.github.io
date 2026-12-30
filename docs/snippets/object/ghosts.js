import { DXObject, isGhost, toRaw } from 'dx-object-js';

const settings = DXObject({ volume: 0 });

// Reading something missing gives a "ghost": a stand-in that can be written through.
console.log(isGhost(settings.theme), isGhost(settings.volume));
// → true false

// Careful: a ghost is an object, so it is always truthy.
console.log(Boolean(settings.theme));
// → true

// For a default value, use toRaw() and ??: a ghost becomes undefined.
console.log(toRaw(settings.theme) ?? 'light', toRaw(settings.volume) ?? 50);
// → light 0

// Reading never creates anything.
console.log(Object.keys(settings));
// → [ 'volume' ]
