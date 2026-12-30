/** What a persistence target (DB record, API wrapper...) must implement. Every method may be async. */
export interface PersistenceMotor {
  /**
   * Stages a value. What it returns is ignored. For a list, the property is the index of an item
   * (`undefined` when it is taken out) or `length`, which comes after the items when they don't
   * leave the record with that length: when the list gets shorter, or longer without new items.
   */
  set(property: string, value: any): unknown;
  /** Persists the staged values. It must throw or reject when it fails. */
  save(): unknown;
  /** Optional: replaces the global `Upload` handler for this target. Returns the value to save. */
  upload?(blob: Blob, format: string | undefined, property: string): unknown;
  /**
   * Optional: called after a failed `save()` to discard the values already `set()`. Without it,
   * a target that keeps them sends the ones that failed with the next save.
   */
  revert?(): unknown;
}

/**
 * Returns the motor of the record that `object` represents. Use it whenever several objects
 * are saved, so that each one reaches its own record. Return the same motor for the same record,
 * and `null` for the objects that are not saved. With `undefined` (no record found) the edit is
 * rolled back. It is called when the save starts, so it must depend only on what it receives.
 */
export type PersistenceMotorResolver = (object: any, root?: any) =>
  PersistenceMotor | null | undefined | Promise<PersistenceMotor | null | undefined>;

export interface SaveIntent {
  /** Value to persist (already processed by its handler, if any). */
  value: any;
  /** Value the property had before the batch started; used for rollbacks. */
  previousValue: any;
  /** Value shown in the object instead of `value` (e.g. `{ url }` for uploaded web images). */
  maskValue?: any;
}
export type SaveIntents = Record<string, SaveIntent>;

/**
 * Processes a value before it is saved. What it returns is what gets saved, `undefined` too: return the
 * value even if you only check it. Throw to refuse it: the edit is rolled back.
 */
export type PropertyHandler = (value: any, previousValue: any, intent: SaveIntent) => any | Promise<any>;

export interface ImagesHandler {
  /**
   * Properties that hold files: a `Blob` / `File`, `{ format, webPath }` or `{ files: FileList }`.
   * `null` or `undefined` removes the file. One that also has a handler of its own isn't uploaded:
   * the handler takes care of it.
   */
  properties: string[];
}

export interface PersistenceReactiveHandlers {
  images?: ImagesHandler;
  [property: string]: PropertyHandler | ImagesHandler | undefined;
}

export interface PersistenceFormHandlers {
  /** Mandatory: the object that receives `set()` and `save()`, or a function that returns it. */
  target: PersistenceMotor | PersistenceMotorResolver;
  images?: ImagesHandler;
  [property: string]: PropertyHandler | ImagesHandler | PersistenceMotor | undefined;
}

/** They only observe: what they return is ignored, and their errors are logged. */
export interface PersistenceHooks<T = any> {
  /** Right before `save()`; only runs when there is something to save. */
  preUpdate?(this: T, toSave: string[], notToSave: string[]): unknown;
  updated?(this: T, saved: string[], intents: SaveIntents): unknown;
  notUpdated?(this: T, failed: string[], intents: SaveIntents): unknown;
}

export interface PersistenceFormHooks<T = any> extends PersistenceHooks<T> {
  preMutation?(this: any, property: string, value: any, object: T, root: any): unknown;
  postMutation?(this: any, property: string, value: any, object: T, root: any): unknown;
}

export interface PersistenceLogger {
  info?(...args: any[]): void;
  warn?(...args: any[]): void;
  error?(...args: any[]): void;
}

/** Replaces the logger. Missing levels are silent; `null` silences everything. */
export declare function PersistenceSetLogger(logger: PersistenceLogger | null): void;

/**
 * Saves every waiting edit now, without waiting for its delay. Resolves when those saves and
 * the ones already in flight have finished. It never rejects: failed saves are rolled back as usual.
 */
export declare function PersistenceFlush(): Promise<void>;

export interface MutationOptions {
  /**
   * Value before the mutation. Needed when the new value has already been applied. A list that is
   * notified that way must be told its `length` too when an item is added beyond its end, and each
   * item that a shorter `length` takes out.
   */
  previousValue?: any;
}

/**
 * Called by the engine once per `PersistenceReactive()`. The listener you register must
 * call `callback` with `this` set to the mutated object, *before* the new value is applied
 * (or afterwards, passing `{ previousValue }`). It may return an unsubscribe function.
 * The index of a list may be given as a number. Symbol keys are ignored: they are never saved.
 */
export type PersistenceReactiveFnCallbacks = (
  className: string,
  callback: (this: any, property: string | number | symbol, value: any, options?: MutationOptions) => boolean
) => unknown;
export declare function PersistenceReactiveSetFn(fn: PersistenceReactiveFnCallbacks): void;

/** A motor per class, or a function that returns the motor of each object of the class. */
export type PersistenceReactiveSource = Record<string, PersistenceMotor | PersistenceMotorResolver>;
/** Sets the sources of every class. It replaces the previous ones. */
export declare function PersistenceReactiveSetSource(source: PersistenceReactiveSource): void;

/** Returns whatever unsubscribe function your `PersistenceReactiveSetFn` listener returned. */
export declare function PersistenceReactive(
  className: string,
  handlers?: PersistenceReactiveHandlers,
  hooks?: PersistenceHooks,
  /** In ms, from 0 up. With anything else, the default is used: 2000. */
  delay?: number
): (() => void) | undefined;

export type PersistenceInternalHandlerFnCallback = (...args: any[]) => any;
export declare function PersistenceInternalHandlerSet(handler: string, fn: PersistenceInternalHandlerFnCallback): void;

/**
 * Called by the engine once per `PersistenceForm()`, which returns what this function returns.
 * Call `callback` on every change, *before* the new value is applied (or afterwards, passing
 * `{ previousValue }`): `object` is the mutated object and `root` the form it belongs to.
 * The index of a list may be given as a number. Symbol keys are ignored: they are never saved.
 */
export type PersistenceFormFnCallback = (
  callback: (property: string | number | symbol, value: any, object: any, root: any, options?: MutationOptions) => Promise<boolean>
) => any;
export declare function PersistenceFormSetFn(fn: PersistenceFormFnCallback): void;

/**
 * Returns whatever your `PersistenceFormSetFn` function returned.
 * Throws a `TypeError` when `handlers.target` is neither a function nor implements `set()` and `save()`.
 */
export declare function PersistenceForm<T = any>(
  handlers: PersistenceFormHandlers,
  hooks?: PersistenceFormHooks,
  /** In ms, from 0 up. With anything else, the default is used: 2000. */
  delay?: number
): T;
