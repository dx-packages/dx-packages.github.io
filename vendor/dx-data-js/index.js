/*
    NOTE: Set "noPropertyAccessFromIndexSignature" to "false" in "tsconfig.json" to allow the use of dot notation for DATAX entries (like "DATAX.entry").
*/

// ─── DATAX ───────────────────────────────────────────────────────────────────

/**
 * @typedef {Object} IDATAXReactivityAdapterValue
 * @property {() => any} get
 * @property {(value: any) => void} set
 * @property {(fn: (value: any) => any) => void} update
 */

/**
 * @typedef {Object} IDATAXReactivityAdapter
 * @property {(initialValue?: any, options?: any) => IDATAXReactivityAdapterValue} create
 * @property {any} [options]
 */

/**
 * @typedef {Object} IDATAX
 * @property {(property: string, setHandler: (subProperty: string, value: any, proxy: any) => boolean | void, getHandler?: ((subProperty: string) => any) | null, replaceHandler?: ((value: any, previousValue: any) => boolean | void) | null) => void} on
 * @property {(property: string) => void} off
 */

/**
 * @typedef {Object} IDATAUnsubscribe
 * @property {() => void} off
 */

/**
 * @typedef {Object} IDATA
 * @property {(name: string, fn_set?: ((value: any) => any) | null, fn_get?: ((value: any) => any) | null) => IDATAUnsubscribe} on
 * @property {(name: string) => void} off
 */

/**
 * @typedef {{ property: string, value: any, cache: WeakMap<object, any>, mixed: boolean, setHandler: Function, getHandler: Function|null, replaceHandler: Function|null, reactiveReference: IDATAXReactivityAdapterValue }} IDATAXContext
 */

// ─────────────────────────────────────────────────────────────────────────────

/** References created by the vanilla adapter: DATAX reads them as plain values instead of accessors. */
const VANILLA_REFERENCES = new WeakSet();

/**
 * Default vanilla reactivity adapter (no framework dependency).
 * With it, `DATAX.prop` returns the value itself instead of an accessor function.
 * @type {IDATAXReactivityAdapter}
 */
export const VanillaReactivityAdapter = {
    create: function(initialValue){
        let _value = initialValue;
        const reference = {
            get: function(){ return _value; },
            set: function(value){ _value = value; },
            update: function(valueFn){ _value = valueFn(_value); }
        };
        VANILLA_REFERENCES.add(reference);
        return reference;
    }
};

/** @type {IDATAXReactivityAdapter} */
let ReactivityAdapter = VanillaReactivityAdapter;

/**
 * Sets a custom reactivity adapter for DATAX (e.g. Svelte stores, SolidJS signals).
 * @param {IDATAXReactivityAdapter} newAdapter
 */
export function DATAXReactivityAdapter(newAdapter){
    if(newAdapter && typeof newAdapter === 'object' && typeof newAdapter.create === 'function'){
        let adapterValue = newAdapter.create(null);
        if(adapterValue && typeof adapterValue.get === 'function' && typeof adapterValue.set === 'function' && typeof adapterValue.update === 'function'){
            ReactivityAdapter = newAdapter;
        }
        else {
            console.error('DATAX: Reactivity adapter failed, doesn\'t have: "get", "set" or "update" methods.');
        }
    }
    else {
        console.error('DATAX: Reactivity adapter error, doesn\'t have: "create" method or isn\'t an "object".');
    }
}

/** Adapter references by property name. Null prototype so names like "constructor" are ordinary keys. @type {Record<string, IDATAXReactivityAdapterValue>} */
const DATAX_STORE = Object.create(null);

/** Active interceptors by property name. @type {Record<string, IDATAXContext>} */
const DATAX_ON = Object.create(null);

/** What each interceptor proxy wraps, and for which property. @type {WeakMap<object, { raw: any, context: IDATAXContext }>} */
const DATAX_PROXIES = new WeakMap();

/** Objects of the built-in classes that don't have a `Symbol.toStringTag`. */
const UNTAGGED_BUILT_INS = /^\[object (Date|RegExp|Number|String|Boolean)\]$/;

/**
 * Tells whether a value can be wrapped in a Proxy: plain objects, arrays and class instances.
 * Built-in objects (Date, Map, File, DOM nodes...) keep their state where a Proxy can't reach it, so their methods would throw.
 * @param {any} value
 * @returns {boolean}
 */
function DATAXIsInterceptable(value){
    if(value === null || typeof value !== 'object'){ return false; }
    if(Array.isArray(value)){ return true; }
    if(ArrayBuffer.isView(value) || UNTAGGED_BUILT_INS.test(Object.prototype.toString.call(value))){ return false; }

    // The other built-in classes have a read-only tag. The one that an application gives to its own classes is a getter, or can be written.
    for(let prototype = Object.getPrototypeOf(value); prototype !== null; prototype = Object.getPrototypeOf(prototype)){
        const tag = Object.getOwnPropertyDescriptor(prototype, Symbol.toStringTag);
        if(tag && tag.writable === false){ return false; }
    }
    return true;
}

/**
 * Removes the proxies that this property (or an already released one) put around a value,
 * so assigning back something read from DATAX never stacks interceptors.
 * Proxies of other active properties are kept: their handlers must still run.
 * @param {any} value
 * @param {IDATAXContext} DATAXProperty
 * @returns {any}
 */
function DATAXUnwrap(value, DATAXProperty){
    let entry = DATAX_PROXIES.get(value);
    while(entry && (entry.context === DATAXProperty || DATAX_ON[entry.context.property] !== entry.context)){
        value = entry.raw;
        entry = DATAX_PROXIES.get(value);
    }
    return value;
}

/**
 * Tells whether an object of another active property already reaches the interceptor of this one:
 * with two properties that contain each other, the path between them would add one more on every step.
 * @param {any} value
 * @param {IDATAXContext} DATAXProperty
 * @returns {boolean}
 */
function DATAXIsIntercepted(value, DATAXProperty){
    for(let entry = DATAX_PROXIES.get(value); entry; entry = DATAX_PROXIES.get(entry.raw)){
        if(entry.context === DATAXProperty){ return true; }
    }
    return false;
}

/**
 * Returns the interceptor proxy of an object, always the same one, or the value itself if it can't be intercepted.
 * @param {any} value
 * @param {IDATAXContext} DATAXProperty
 * @returns {any}
 */
function DATAXWrap(value, DATAXProperty){
    let proxy = DATAXProperty.cache.get(value);
    if(!proxy){
        if(!DATAXIsInterceptable(value) || DATAXIsIntercepted(value, DATAXProperty)){ return value; }
        proxy = new Proxy(value, DATAXPropertyInterceptor(DATAXProperty, function(){ return proxy; }));
        DATAXProperty.cache.set(value, proxy);
        DATAX_PROXIES.set(proxy, { raw: value, context: DATAXProperty });
    }
    return proxy;
}

/**
 * Puts the original objects back in the places of a released value that hold proxies of its property.
 * They get there with updates like `DATAX.user = { ...DATAX.user }` or `DATAX.user.list = DATAX.user.list.filter(...)`.
 * @param {IDATAXContext} DATAXProperty
 */
function DATAXRestore(DATAXProperty){
    // The Set grows while it's being walked: every object is visited once.
    const objects = new Set([DATAXProperty.value]);
    for(const object of objects){
        // What belongs to another property is left as it is: writing there would run its handlers.
        if(DATAX_PROXIES.has(object)){ continue; }

        for(const key of Reflect.ownKeys(object)){
            const descriptor = Object.getOwnPropertyDescriptor(object, key);
            if(!descriptor || descriptor.value === null || typeof descriptor.value !== 'object'){ continue; }

            const value = DATAXUnwrap(descriptor.value, DATAXProperty);
            if(value !== descriptor.value && descriptor.writable){ object[key] = value; }
            if(DATAXIsInterceptable(value)){ objects.add(value); }
        }
    }
}

/**
 * Creates a Proxy handler that intercepts get/set/delete on a DATAX property's value.
 * Once the property is released with `off`, proxies that are still referenced become transparent.
 * @param {IDATAXContext} DATAXProperty
 * @param {() => any} getProxy - Returns the proxy that uses this handler.
 * @returns {ProxyHandler<any>}
 */
function DATAXPropertyInterceptor(DATAXProperty, getProxy){
    const isActive = function(){ return DATAX_ON[DATAXProperty.property] === DATAXProperty; };
    const notify = function(){ DATAXProperty.reactiveReference.update(function(t){ return t; }); };

    return {
        set: function(target, subProperty, value, receiver){
            const proxy = getProxy();
            // An object created from this one (`Object.create(DATAX.user)`) keeps its own changes.
            if(receiver !== proxy && Object.prototype.isPrototypeOf.call(proxy, receiver)){
                return Reflect.set(target, subProperty, value, receiver);
            }

            const active = isActive();
            value = DATAXUnwrap(value, DATAXProperty);
            if(!active || typeof subProperty === 'symbol' || DATAXProperty.setHandler.call(target, subProperty, value, proxy) !== false){
                target[subProperty] = value;
                if(active){
                    if(value !== null && typeof value === 'object'){ DATAXProperty.mixed = true; }
                    notify();
                }
            }
            return true;
        },
        deleteProperty: function(target, subProperty){
            const active = isActive();
            // A delete is reported to the setHandler as a set to `undefined`.
            if(!active || typeof subProperty === 'symbol' || DATAXProperty.setHandler.call(target, subProperty, undefined, getProxy()) !== false){
                delete target[subProperty];
                if(active){ notify(); }
            }
            return true;
        },
        get: function(target, subProperty){
            const stored = target[subProperty];
            if(!isActive()){ return stored; }

            let value = stored;
            if(typeof subProperty !== 'symbol' && typeof DATAXProperty.getHandler === 'function'){
                const replacement = DATAXProperty.getHandler.call(target, subProperty);
                if(replacement !== undefined){ value = replacement; }
            }

            value = DATAXWrap(DATAXUnwrap(value, DATAXProperty), DATAXProperty);

            if(value !== stored){
                // A Proxy must report the real value of a read-only, non-configurable property (frozen objects), or the read throws.
                const descriptor = Object.getOwnPropertyDescriptor(target, subProperty);
                if(descriptor && descriptor.configurable === false && descriptor.writable === false){ return stored; }
            }

            return value;
        }
    };
}

/**
 * Replaces the whole value of an intercepted property.
 * @param {string} property
 * @param {any} value
 */
function DATAXReplace(property, value){
    let context = DATAX_ON[property];
    // A function updates the current value, as in the properties that aren't intercepted.
    if(typeof value === 'function'){ value = value(DATAXWrap(context.value, context)); }
    value = DATAXUnwrap(value, context);

    if(!DATAXIsInterceptable(value)){ return DATAXWarnLocked(property); }
    if(typeof context.replaceHandler === 'function' && context.replaceHandler(value, context.value) === false){ return; }

    // The handler may have released the property, or intercepted it again.
    context = DATAX_ON[property];
    if(context){
        context.value = value;
        context.mixed = true;
        // Only the whole object gets a new proxy, so the adapters that compare by identity notice the change. The objects inside keep theirs.
        context.cache.delete(value);
        value = DATAXWrap(value, context);
    }
    DATAX_STORE[property].set(value);
}

/** @param {string} property */
function DATAXWarnLocked(property){
    console.warn('"' + property + '" property is an object that can\'t be another type. Or use the "off" method to unlock it.');
}

const DATAX_METHODS = {
    /**
     * Removes the interceptor from a property, restoring direct access.
     * @param {string} property
     */
    off: function(property){
        const context = DATAX_ON[property];
        if(!context){
            return console.warn('DATAX: Property "' + property + '" doesn\'t exist.');
        }
        delete DATAX_ON[property];
        // It may be an object read from another property that has been released since then.
        context.value = DATAXUnwrap(context.value, context);
        // Without stored objects there is nothing to look for in the (maybe large) value.
        if(context.mixed){ DATAXRestore(context); }
        DATAX_STORE[property].set(context.value);
    },

    /**
     * Registers set/get interceptors on an existing object property.
     * @param {string} property - Name of the DATAX property (must already exist and be an object).
     * @param {(subProperty: string, value: any, proxy: any) => boolean | void} setHandler - Called on every set (and delete, as a set to `undefined`). `proxy` is the intercepted object being changed. Return `false` to cancel the mutation.
     * @param {((subProperty: string) => any) | null} [getHandler] - Called on every get. Return a value to replace the read one, or `undefined` to keep it. Optional.
     * @param {((value: any, previousValue: any) => boolean | void) | null} [replaceHandler] - Called when the whole object is replaced (`DATAX.user = other`), which doesn't run the setHandler. Return `false` to cancel it. Optional.
     */
    on: function(property, setHandler, getHandler = null, replaceHandler = null){
        if(typeof DATAX_ON[property] !== 'undefined'){
            return console.error('DATAX: Property "' + property + '" already on.');
        }

        if(typeof setHandler !== 'function'){
            return console.error('DATAX: "setHandler" must be a function.');
        }

        const reactiveReference = DATAX_STORE[property];

        if(typeof reactiveReference === 'undefined'){
            return console.error('DATAX: Property "' + property + '" doesn\'t exist.');
        }

        const currentValue = reactiveReference.get();
        if(!DATAXIsInterceptable(currentValue)){
            return console.warn('DATAX: "' + property + '" property isn\'t an object that can be intercepted (plain object, array or class instance).');
        }

        const context = {
            property,
            value: currentValue,
            cache: new WeakMap(),
            mixed: false,
            setHandler,
            getHandler,
            replaceHandler,
            reactiveReference
        };
        context.value = DATAXUnwrap(currentValue, context);
        DATAX_ON[property] = context;

        reactiveReference.set(DATAXWrap(context.value, context));
    }
};

/**
 * Reactive state store with support for custom reactivity adapters.
 * Properties are transparently wrapped in the adapter's reactive primitives.
 * @type {IDATAX}
 */
export const DATAX = new Proxy(DATAX_METHODS, {
    get: function(target, property){
        if(typeof property === 'symbol'){ return undefined; }
        if(property === 'on' || property === 'off'){ return target[property]; }

        const reference = DATAX_STORE[property];
        if(typeof reference === 'undefined'){ return undefined; }
        return VANILLA_REFERENCES.has(reference) ? reference.get() : reference.get;
    },
    set: function(target, property, value){
        if(typeof property === 'symbol'){ return false; }

        if(property === 'on' || property === 'off'){
            console.error('DATAX: "' + property + '" is a reserved name.');
            return true;
        }

        const reference = DATAX_STORE[property];

        if(typeof reference === 'undefined'){
            DATAX_STORE[property] = ReactivityAdapter.create(value);
        }
        else if(DATAX_ON[property]){
            DATAXReplace(property, value);
        }
        else if(typeof value === 'function'){
            // A function updates the current value (`DATAX.count = n => n + 1`). With nothing to update, or over another function, it's stored.
            // It's decided inside `update` because reading the property here would make a running effect depend on what it writes.
            reference.update(function(current){
                return current === undefined || current === null || typeof current === 'function' ? value : value(current);
            });
        }
        else {
            reference.set(value);
        }
        return true;
    },
    deleteProperty: function(target, property){
        if(property === 'on' || property === 'off'){
            console.error('DATAX: "' + property + '" is a reserved name.');
            return true;
        }
        if(typeof property === 'symbol' || typeof DATAX_STORE[property] === 'undefined'){ return true; }
        if(DATAX_ON[property]){
            DATAXWarnLocked(property);
            return true;
        }
        // The reference is kept: whoever already holds it (e.g. a template with the signal) sees `undefined` and any later value.
        DATAX_STORE[property].set(undefined);
        return true;
    }
});

export default DATAX;

// ─── DATA ─────────────────────────────────────────────────────────────────────

const DATA_REFERENCES = new Map();

/**
 * Passes a value through the interceptors of a property, in order.
 * They may unsubscribe or subscribe while running: the removed ones no longer run, and the new ones start with the next value.
 * @param {Set<{ fn_set: any, fn_get: any }>} interceptors
 * @param {'fn_set' | 'fn_get'} type
 * @param {any} value
 * @returns {any}
 */
function DATAIntercept(interceptors, type, value){
    for(const interceptor of Array.from(interceptors)){
        const fn = interceptor[type];
        if(typeof fn !== 'function' || !interceptors.has(interceptor)){ continue; }
        const new_value = fn(value);
        if(new_value !== undefined){ value = new_value; }
    }
    return value;
}

/**
 * Simple state object with chainable get/set interceptors per property.
 * @type {IDATA}
 */
export const DATA = {};

Object.defineProperty(DATA, 'on', {
    /**
     * Registers get/set interceptors on a DATA property.
     * Can be called multiple times on the same property to stack interceptors.
     * @param {string} name - Property name.
     * @param {((value: any) => any) | null} [fn_set] - Interceptor called on set. Return a value to replace it.
     * @param {((value: any) => any) | null} [fn_get] - Interceptor called on get. Return a value to replace it.
     * @returns {IDATAUnsubscribe}
     */
    value: function setAndGetReaction(name, fn_set = null, fn_get = null){
        if(name === 'on' || name === 'off'){
            console.error('DATA: "' + name + '" is a reserved name.');
            return { off: function(){} };
        }

        const descriptor = Object.getOwnPropertyDescriptor(DATA, name);
        // `delete DATA.count` takes the interceptors out with the property: then it starts again.
        let _recently_set = DATA_REFERENCES.has(name) && descriptor !== undefined && descriptor.get === DATA_REFERENCES.get(name).get;
        let _has_previous = !_recently_set && descriptor !== undefined;
        let _already_set = _has_previous ? DATA[name] : null;

        if(!_recently_set){
            const reference = {
                value: null,
                interceptors: new Set(),
                get: function(){ return DATAIntercept(reference.interceptors, 'fn_get', reference.value); }
            };
            DATA_REFERENCES.set(name, reference);
        }

        let property = DATA_REFERENCES.get(name);
        // Each subscription has its own entry, so the same function can be used in several of them.
        const interceptor = { fn_set, fn_get };
        property.interceptors.add(interceptor);

        if(!_recently_set){
            Object.defineProperty(DATA, name, {
                set: function(value){ property.value = DATAIntercept(property.interceptors, 'fn_set', value); },
                get: property.get,
                enumerable: true,
                configurable: true
            });

            if(_has_previous){
                DATA[name] = _already_set;
            }
        }

        return {
            off: function(){ property.interceptors.delete(interceptor); }
        };
    },
    enumerable: true,
    writable: false,
    configurable: false
});

Object.defineProperty(DATA, 'off', {
    /**
     * Removes a property and all its interceptors from DATA.
     * @param {string} name
     */
    value: function setAndGetDeletion(name){
        if(DATA_REFERENCES.has(name)){
            delete DATA[name];
            DATA_REFERENCES.delete(name);
        } else {
            console.error('Property "' + name + '" wasn\'t declared.');
        }
    },
    enumerable: true,
    writable: false,
    configurable: false
});