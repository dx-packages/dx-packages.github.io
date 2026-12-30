# TypeScript

`$Config` infers its types from the object. For the global ones, declare their shape once with module augmentation.

<<< @/snippets/ts/central.ts

## Notes

- Values are typed as deeply `readonly`: writing them is a compile error as well as a runtime one.
- A configuration expanded later is typed by what that call returns, not by the original variable.
