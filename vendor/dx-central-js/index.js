const Central = Object.create(null);
const Containers = new WeakMap();
const Raws = new WeakMap();
const Reserved = new Set(['__proto__', 'prototype', 'constructor']);
const FunctionMetadata = new Set(['length', 'name', 'caller', 'arguments']);

export const $Config = createImmutable('Config', function(){ return Object.create(null); });
export const $Settings = createImmutable('Settings', Object.create(null));
const registry = createImmutableInterceptors('Register', Central);
export const $Register = function(object){
    if(arguments.length){ assertSource('Register', object); }
    deepMergeNoOverwrite(registry, Central, object, true);
    return $Register;
};

export const $Central = function(object){
    // Without a source ($Central(), or an optional one that is not there) it is the live view of the registry.
    const isCentral = object === undefined || object === null;
    if(!isCentral){ assertSource('Central', object); }
    // $Settings / $Config handles are functions, but what counts is their data: they are copied like any object.
    object = resolveContainer(object);
    let target = Central;
    if(!isCentral){
        target = isFn(object) ? unwrap(object) : (Array.isArray(object) ? [] : Object.create(null));
    }

    let interceptors = createImmutableInterceptors('Register', target, function(){
        return ' and Central(' + (!isCentral ? getType(object) : '') + ')';
    });

    if(!isCentral){
        if(!isFn(object)){ deepMergeNoOverwrite(interceptors, target, object, true); }
        deepMergeNoOverwrite(interceptors, target, Central, true);
    }

    const view = new Proxy(target, interceptors.handlers);
    Raws.set(view, target);
    return view;
};

function createImmutable(name, dataContainer){
    if(isFn(dataContainer)){
        return function(){
            return createImmutable(name, dataContainer()).apply(this, arguments);
        };
    }

    let interceptors = createImmutableInterceptors(name, dataContainer);
    let target = new Proxy(
        createImmutableFunction(name, function(object){
            if(arguments.length){ assertSource(name, object); }
            deepMergeNoOverwrite(interceptors, dataContainer, object, false);
            return target;
        }),
        interceptors.handlers
    );
    Containers.set(target, dataContainer);
    return target;
}

// The library writes in the containers themselves: whatever reaches these proxies comes from outside, and is refused.
// "getSetHint" completes the advice on how to add a key.
function createImmutableInterceptors(name, dataContainer, getSetHint){
    return {
        wrap: function(container){
            let proxy = new Proxy(container, createImmutableInterceptors(name, container, getSetHint).handlers);
            Raws.set(proxy, container);
            return proxy;
        },
        handlers: {
            defineProperty: function(target, prop){
                throw new Error('Cannot define property "' + String(prop) + '" on ' + name);
            },

            setPrototypeOf: function(){
                throw new Error('Cannot change prototype of ' + name);
            },

            preventExtensions: function(){
                throw new Error('Cannot prevent extensions of ' + name);
            },

            set: function(target, prop, value){
                if(!(prop in dataContainer)){
                    throw new Error('Set with ' + name + '({ "' + String(prop) +'": ' + getDisplayValue(value) + ' })' + (getSetHint ? getSetHint() : ''));
                }
                throw new Error('Cannot reassign "' + String(prop) +'"');
            },

            deleteProperty: function(target, prop){
                throw new Error('Can\'t delete "' + String(prop) + '"');
            },

            get: function(target, prop){
                if(holds(dataContainer, prop)){ return Reflect.get(dataContainer, prop); }
                if(prop === 'toJSON' && target !== dataContainer){
                    return function(){ return Object.assign(Object.create(null), dataContainer); };
                }
                if(inTarget(target, prop)){ return Reflect.get(target, prop); }
                return undefined;
            },

            has: function(target, prop){
                return holds(dataContainer, prop) || inTarget(target, prop);
            },

            ownKeys: function(){
                return Reflect.ownKeys(dataContainer);
            },

            getOwnPropertyDescriptor: function(target, prop){
                let descriptor = Reflect.getOwnPropertyDescriptor(dataContainer, prop);
                // A proxy can only report a non-configurable property when its target has one.
                if(descriptor && target !== dataContainer){ descriptor.configurable = true; }
                return descriptor;
            }
        }
    };
}

function createImmutableFunction(name, targetFn){
    // Arrow function: no own non-configurable "prototype", so ownKeys can expose only the data.
    const handler = (...args) => targetFn(...args);
    Object.defineProperty(handler, 'name', { value: name });
    return handler;
}

// Anything else (undefined, a string, a Date...) has no keys to store: it's a mistake, not an empty configuration.
function assertSource(name, object){
    if(!isCorrectObject(object)){
        throw new TypeError(name + ' expects an object, received "' + getType(object) + '"');
    }
}

// Works out the whole merge first (the new keys go to "pending" instead of the containers) and stores it at the end,
// so a failed merge never leaves a half-applied state.
function deepMergeNoOverwrite(interceptors, target, source, silent){
    const context = {
        interceptors: interceptors,
        silent: silent,
        pending: new Map(),
        functions: new Set(),
        created: new WeakMap(),
        merged: new WeakMap()
    };
    merge(context, target, source);

    for(let fn of context.functions){ Object.freeze(fn); }
    for(let [container, keys] of context.pending){
        for(let [key, value] of keys){ setLocked(container, key, value); }
    }
}

function merge(context, target, source, parentKey){
    source = resolveContainer(source);
    if(!isCorrectObject(source) || wasMerged(context, source, target)){ return; }
    if(hasInheritedMembers(source)){
        throw new TypeError('Unsupported value type "' + getTypeName(source) + '"' + (parentKey ? ' at "' + parentKey.join('"."') + '"' : '') + ': only own properties can be stored, what it inherits from its prototype would be lost');
    }

    for(let key of Reflect.ownKeys(source)){
        if(isReserved(source, key)){ continue; }

        let sourceValue = resolveContainer(source[key]);
        let path = (parentKey || []).concat([String(key)]);
        if(!hasKey(context, target, key, source)){
            // Only a function that $Central() received can be like this: the containers are never frozen.
            if(!Object.isExtensible(target)){
                throw new TypeError('Central cannot add "' + path.join('"."') + '" to a function that is not extensible (it is frozen, or stored in a configuration)');
            }
            if(isCorrectObject(sourceValue)){
                lockKey(context, target, key, createLocked(context, sourceValue, path));
            }
            else if(sourceValue === null || typeof sourceValue !== 'object'){
                lockKey(context, target, key, sourceValue);
            }
            else {
                // Date, Map, Set, etc. cannot be locked deeply.
                throw new TypeError('Unsupported value type "' + getType(sourceValue) + '" at "' + path.join('"."') + '"');
            }
        }
        else if(isOwnKey(context, target, key) && canMerge(context, getKey(context, target, key), sourceValue)){
            merge(context, unwrap(getKey(context, target, key)), sourceValue, path);
        }
        else if(!context.silent){
            throw new Error('Cannot reassign "' + path.join('"."') + '"');
        }
    }
}

function createLocked(context, sourceValue, path){
    // Shared and circular references resolve to the container already created for them.
    let created = context.created.get(sourceValue);
    if(created){ return created; }

    if(isFn(sourceValue)){
        // What $Central(function) returns is already locked, but the function behind it is not.
        context.functions.add(unwrap(sourceValue));
        return sourceValue;
    }

    let container = Array.isArray(sourceValue) ? [] : Object.create(null);
    created = context.interceptors.wrap(container);
    context.created.set(sourceValue, created);
    merge(context, container, sourceValue, path);
    return created;
}

function wasMerged(context, source, target){
    let targets = context.merged.get(source);
    if(!targets){
        targets = new WeakSet();
        context.merged.set(source, targets);
    }
    if(targets.has(target)){ return true; }
    targets.add(target);
    return false;
}

function hasKey(context, target, key, source){
    let pending = context.pending.get(target);
    if(pending !== undefined && pending.has(key)){ return true; }
    // A list may have a property called like one of the methods that it inherits.
    return Array.isArray(target) && Array.isArray(source) ? hasOwnProperty(target, key) : holds(target, key);
}

// What a function inherits (from its class, or from every function) is never merged into.
function isOwnKey(context, target, key){
    let pending = context.pending.get(target);
    return (pending !== undefined && pending.has(key)) || hasOwnProperty(target, key);
}

function getKey(context, target, key){
    let pending = context.pending.get(target);
    return (pending !== undefined && pending.has(key)) ? pending.get(key) : target[key];
}

function lockKey(context, target, key, value){
    if(!context.pending.has(target)){ context.pending.set(target, new Map()); }
    context.pending.get(target).set(key, value);
}

function setLocked(target, key, value){
    Object.defineProperty(target, key, {
        value: value,
        writable: false,
        configurable: false,
        enumerable: true
    });
}

// Exposes call/apply/bind of the function target, but never its constructor, its prototype or its own
// "name" and "length", which would pass for configuration values that nobody set.
function inTarget(target, prop){
    return !Reserved.has(prop) && !hasOwnProperty(target, prop) && holds(target, prop);
}

// Whether the key can be read. Functions inherit a "caller" and an "arguments" that throw.
function holds(container, key){
    if(isFn(container) && (key === 'caller' || key === 'arguments')){ return hasOwnProperty(container, key); }
    return key in container;
}

// Own keys that are not data: the ones that lead to a prototype, the one that would make the container pass for
// something else than an object, the length of a list and the metadata of a function (unlike it, a static field
// called "name" is enumerable).
function isReserved(source, key){
    if(Reserved.has(key) || key === Symbol.toStringTag){ return true; }
    if(Array.isArray(source)){ return key === 'length'; }
    return isFn(source) && FunctionMetadata.has(key) && !Object.prototype.propertyIsEnumerable.call(source, key);
}

function unwrap(container){
    return Raws.get(container) || container;
}

// Objects are merged key by key. Where the first one wins silently ($Register, $Central), a list is a single
// value: filling the free indexes of one with the items of another would make up a list that nobody registered.
// A class instance is a single value too, and so is an object that a function already had when $Central() received
// it: only the containers that the library has created are merged into.
function canMerge(context, current, value){
    if(!Raws.has(current)){ return false; }
    if(Array.isArray(current) && Array.isArray(value)){ return !context.silent; }
    return isObject(current) && isObject(value) && !hasInheritedMembers(value);
}

// Class instances with methods or accessors, and objects created from another one.
function hasInheritedMembers(object){
    if(isFn(object) || Array.isArray(object)){ return false; }
    let proto = Object.getPrototypeOf(object);
    while(proto !== null){
        const next = Object.getPrototypeOf(proto);
        // The chain of a plain object ends in the Object.prototype of some realm, which every object shares.
        const isObjectPrototype = next === null && hasOwnProperty(proto, 'hasOwnProperty');
        if(!isObjectPrototype && Reflect.ownKeys(proto).some((key) => key !== 'constructor')){ return true; }
        proto = next;
    }
    return false;
}

// The class of an instance ("Db"); for anything else, its generic type ("[object Object]").
function getTypeName(object){
    const constructor = object.constructor;
    const name = isFn(constructor) && typeof constructor.name === 'string' ? constructor.name : '';
    return name && name !== 'Object' ? name : getType(object);
}

function isCorrectObject(object){
    return isFn(object) || isObject(object) || Array.isArray(object);
}

function isObject(object){
    return getType(object) === '[object Object]';
}

function isFn(fn){
    return typeof fn === 'function';
}

function getType(target){
    return Object.prototype.toString.call(target);
}

function getDisplayValue(value){
    if(isObject(value)){ return '{...}'; }
    if(Array.isArray(value)){ return '[...]'; }
    return isFn(value) || (typeof value === 'object' && value !== null) ? getType(value) : String(value);
}

function hasOwnProperty(object, property){
    return Object.prototype.hasOwnProperty.call(object, property);
}

// $Settings / $Config handles nested as values are copied by their data, like top-level sources.
function resolveContainer(value){
    return Containers.get(value) || value;
}
