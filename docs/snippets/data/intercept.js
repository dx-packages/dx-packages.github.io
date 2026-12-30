import DATAX from 'dx-data-js';

DATAX.account = { email: 'ana@example.com', token: 'sk-123456', tags: [] };

DATAX.on(
  'account',
  // set handler: runs before the change is applied
  (property, value) => console.log('set', property, value),
  // get handler (optional): return a value to replace what is read
  (property) => (property === 'token' ? '••••' : undefined),
);

console.log(DATAX.account.token, DATAX.account.email);
// → •••• ana@example.com

DATAX.account.tags.push('vip'); // nested objects and arrays are intercepted too
// → set 0 vip
// → set length 1

delete DATAX.account.email; // reported as a set to undefined
// → set email undefined

DATAX.off('account'); // back to the plain object
console.log(DATAX.account.token);
// → sk-123456
