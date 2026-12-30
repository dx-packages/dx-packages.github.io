/** The registry: one namespace per key, each with its dependencies. */
export type BindingTypes = Record<string|symbol, any>;

export interface BindOptions {
  /** Names of the namespaces to bind. If omitted, all of them are bound. */
  namespaces?: ReadonlyArray<string | symbol>;
  /** Processes the target before binding, e.g. `(target) => new target()`. Its result is the new target. */
  upperMode?: (target: any, globalSource: BindingTypes) => any;
  /**
   * Creates or processes the container of each namespace. `previousNamespace` is the one the target already has.
   * The methods that the container already has are kept, instead of the ones that a class instance inherits.
   */
  middleMode?: (namespace: any, previousNamespace: any) => any;
  /** Processes the value of each property. It doesn't receive the methods and accessors that a class instance inherits. */
  lowerMode?: (property: any, previousProperty: any) => any;
  /** Logs every error instead of throwing it. What fails is skipped and the rest is bound; if `upperMode` fails, nothing is bound. */
  silent?: boolean;
  /** Same, only for the errors inside a namespace (`middleMode`, `lowerMode` or an invalid namespace). */
  internalSilent?: boolean;
  /** `false` skips the namespaces whose key is a symbol. Default: `true`. */
  symbol?: boolean;
  /** `false` skips the properties whose key is a symbol. Default: `true`. */
  internalSymbol?: boolean;
  /**
   * `Bind`: `true` bypasses the reserved properties blacklist (Prototype Pollution protection).
   * `SetRegistry`: `true` uses the object as it is, instead of a copy without prototype. Default: `false`.
   */
  raw?: boolean;
}

/**
 * Merges new dependencies into the global source and returns the resulting one.
 * Namespaces that already exist are merged too, into a new object: new properties are added and repeated ones are replaced.
 */
export function Registry(dataToMerge: BindingTypes, options?: BindOptions): BindingTypes;

/** Replaces the global source of dependencies and returns the previous one. */
export function SetRegistry(dataToBind: BindingTypes, options?: BindOptions): BindingTypes;

/** Clears the global source of dependencies. */
export function EmptyRegistry(): void;

/** Binds the global source of dependencies to an object, function or class, and returns it (or what `upperMode` returned). */
export function Bind(
  target: any,
  options?: BindOptions
): any;