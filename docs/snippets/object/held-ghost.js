import { DXObject, isGhost } from 'dx-object-js';

const form = DXObject({});

// Keep a missing branch in a variable…
const address = form.user.address;
console.log(isGhost(address));
// → true

// …and from the first change made through it, it *is* the created object.
address.city = 'Madrid';
address.zip = '28001';
console.log(isGhost(address), JSON.stringify(address));
// → false {"city":"Madrid","zip":"28001"}

form.billing = address; // stores the object, not a proxy
console.log(form.billing.city, form.user.address.zip);
// → Madrid 28001
