import DATAX from 'dx-data-js';

DATAX.user = { name: 'Ana' };

DATAX.on(
  'user',
  (property, value) => console.log('set', property, value), // changes inside
  null,
  // replace handler: runs when the whole object is assigned
  (next, previous) => {
    if (!next.name) {
      console.log('rejected: a user needs a name');
      return false;
    }
    console.log('replaced', previous.name, '→', next.name);
  },
);

DATAX.user = { name: '' };
// → rejected: a user needs a name
DATAX.user = { name: 'Eva' };
// → replaced Ana → Eva
console.log(DATAX.user.name);
// → Eva

// An intercepted property is locked to objects.
DATAX.user = null;
// ⚠ "user" property is an object that can't be another type. Or use the "off" method to unlock it.
DATAX.off('user');
DATAX.user = null;
console.log(DATAX.user);
// → null
