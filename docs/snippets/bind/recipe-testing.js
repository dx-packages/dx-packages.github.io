import { Bind, Registry, SetRegistry } from 'dx-bind-js';

Registry({
  service: { mailer: { send: (to) => console.log('real email to', to) } },
});

function signUp(email) {
  const { service } = Bind({}, { namespaces: ['service'] });
  service.mailer.send(email);
}

signUp('ana@example.com');
// → real email to ana@example.com

// In a test: swap the registry, and put it back afterwards.
const sent = [];
const previous = SetRegistry({ service: { mailer: { send: (to) => sent.push(to) } } });
signUp('test@example.com');
console.log(sent);
// → [ 'test@example.com' ]
SetRegistry(previous);

signUp('eva@example.com');
// → real email to eva@example.com
