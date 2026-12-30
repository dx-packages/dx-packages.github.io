import { Bind, Registry } from 'dx-bind-js';

Registry({
  math: {
    add: (a, b) => a + b,
    double: (n) => n * 2,
  },
});

// Wrap every function to log its calls, without touching the originals.
const traced = (value) => {
  if (typeof value !== 'function') return value;
  return (...args) => {
    const result = value(...args);
    console.log(`${value.name}(${args.join(', ')}) → ${result}`);
    return result;
  };
};

const { math } = Bind({}, { lowerMode: traced });
math.add(2, 3);
// → add(2, 3) → 5
math.double(21);
// → double(21) → 42
