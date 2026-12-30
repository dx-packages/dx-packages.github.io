/** Only exists in the types: what a configuration holds. */
declare const data: unique symbol;
export {};

/** Deeply read-only version of `T`. Functions keep their signature; a nested configuration is stored as plain data. */
export type Locked<T> = T extends { readonly [data]: infer U } ? Locked<U>
    : T extends Function ? T
    : T extends object ? { readonly [K in keyof T]: Locked<T[K]> }
    : T;

/**
 * Shape of `$Settings`. Extend it to get typed access:
 *
 * ```ts
 * declare module 'dx-central-js' {
 *     interface SettingsData { api: { url: string } }
 * }
 * ```
 */
export interface SettingsData {}

/** Shape of the registry read through `$Central()`. Extend it like `SettingsData`. */
export interface CentralData {}

export interface ConfigMethods<T> {
    readonly [data]: T;
    (): ConfigHandle<T>;
    /** Adds new keys. Throws if a key already exists. Returns the same configuration, typed with the new keys. */
    <U extends object>(object: U): ConfigHandle<T & U>;
    /** Plain top-level snapshot. */
    toJSON(): any;
}

/** An immutable configuration. Call it to add new keys. */
export type ConfigHandle<T> = Locked<T> & ConfigMethods<T>;

export type SettingsHandle = Locked<SettingsData> & {
    readonly [data]: SettingsData & { readonly [key: string]: any };
    (): SettingsHandle;
    /** Adds new keys. Throws if a key already exists. */
    (object: object): SettingsHandle;
    /** Plain top-level snapshot. */
    toJSON(): any;
    readonly [key: string]: any;
} & {
    /** Every function has them, but here they are keys like any other. */
    readonly [K in Exclude<'name' | 'length', keyof SettingsData>]: any;
};

export type RegisterFunction = {
    (): RegisterFunction;
    /** Registers new keys. Keys that already exist are ignored. */
    (object: object): RegisterFunction;
};

export type CentralView = Locked<CentralData> & { readonly [key: string]: any };

/** Global, application-wide configuration. */
export const $Settings: SettingsHandle;

/** Creates an independent configuration. */
export function $Config(): ConfigHandle<{}>;
export function $Config<T extends object>(object: T): ConfigHandle<T>;

/** Adds keys to the shared registry: the first one to register a key wins. */
export const $Register: RegisterFunction;

/** Live, read-only view of the registry. */
export function $Central(object?: null): CentralView;
/** Read-only copy of a configuration merged with the registry. The keys of the configuration win. */
export function $Central<T>(object: ConfigHandle<T>): Locked<T> & CentralView;
export function $Central(object: SettingsHandle): Locked<SettingsData> & CentralView;
/** Uses the function itself as the container: the registered keys that it doesn't have are added to it. */
export function $Central<T extends Function>(object: T): T & CentralView;
/** Read-only copy of the object merged with the registry. The keys of the object win. */
export function $Central<T extends object>(object: T): Locked<T> & CentralView;
/** An optional source: without it, this is the live view of the registry. */
export function $Central<T extends object>(object: T | null | undefined): Partial<Locked<T>> & CentralView;
