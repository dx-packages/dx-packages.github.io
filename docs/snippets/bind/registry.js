import { Bind, EmptyRegistry, Registry, SetRegistry } from 'dx-bind-js';

Registry({ service: { mail: 'smtp' } });
// Registering a namespace again merges it: new keys are added, repeated ones replaced.
Registry({ service: { sms: 'twilio', mail: 'ses' } });
console.log({ ...Bind({}).service });
// → { mail: 'ses', sms: 'twilio' }

// SetRegistry replaces everything, and returns what there was.
const previous = SetRegistry({ config: { debug: true } });
console.log(Object.keys(Bind({})));
// → [ 'config' ]
SetRegistry(previous);
console.log(Object.keys(Bind({})));
// → [ 'service' ]

EmptyRegistry();
console.log(Object.keys(Bind({})));
// → []
