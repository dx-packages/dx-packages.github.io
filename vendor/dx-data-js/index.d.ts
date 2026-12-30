export interface IDATAXReactivityAdapter {
    create: (initialValue?: any, options?: any) => {
        get: () => any,
        set: (v: any) => void,
        update: (fn: (value: any) => any) => void
    };
    options?: any;
}

export type IDATAXProperty<T> = any;

export interface IDATAX {
    on: IDATAXOnCommand;
    off: IDATAXOffCommand;
    [key: string]: IDATAXProperty<any>;
}

export interface IDATAXOnCommand {
    (
        property: string,
        /** `proxy` is the intercepted object being changed, and `this` the raw one. Return `false` to cancel the mutation. */
        setHandler: (this: any, subProperty: string, value: any, proxy: any) => boolean | void,
        /** `this` is the raw object being read. Return a value to replace the read one, or `undefined` to keep it. */
        getHandler?: ((this: any, subProperty: string) => any) | null,
        /** Called when the whole object is replaced, which doesn't run the setHandler. Return `false` to cancel it. */
        replaceHandler?: ((value: any, previousValue: any) => boolean | void) | null
    ): void;
}

export interface IDATAXOffCommand {
    (property: string): void;
}

export interface IDATAUnsubscribe {
    off: () => void;
}

export type IDATAProperty<T> = any;

export interface IDATA {
    on: (
        name: string,
        fn_set?: ((value: any) => any) | null,
        fn_get?: ((value: any) => any) | null
    ) => IDATAUnsubscribe;
    off: (name: string) => void;
    [key: string]: IDATAProperty<any>;
}

export const VanillaReactivityAdapter: IDATAXReactivityAdapter;
export function DATAXReactivityAdapter(newAdapter: IDATAXReactivityAdapter): void;

export const DATAX: IDATAX;
export const DATA: IDATA;
export default DATAX;
