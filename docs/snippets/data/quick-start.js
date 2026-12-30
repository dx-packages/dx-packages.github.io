import DATAX from 'dx-data-js';

// Assign anything: the property exists from now on.
DATAX.user = { name: 'Ana', age: 30 };
DATAX.visits = 1;
DATAX.visits = (n) => n + 1; // a function updates the current value
console.log(DATAX.user.name, DATAX.visits);
// → Ana 2

// Watch (and veto) every change inside an object.
DATAX.on('user', (property, value) => {
  if (property === 'age' && value < 0) {
    console.log('rejected', value);
    return false; // the change doesn't happen
  }
  console.log(property, '→', value);
});

DATAX.user.name = 'Luis';
// → name → Luis
DATAX.user.age = -5;
// → rejected -5
console.log(DATAX.user.age);
// → 30
