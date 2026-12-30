/**
 * @typedef {Record<string, any>} BindingTypes
 * @typedef {Object} BindOptions
 * @property {Function} [upperMode] - Called as: (target, globalSource). Used to process the target class/object.
 * @property {Function} [middleMode] - Called as: (source, previousSource). Used to create/process the namespace container.
 * @property {Function} [lowerMode] - Called as: (value, previousValue). Used to process property values.
 * @property {ReadonlyArray<string|symbol>} [namespaces] - Specific module names to bind.
 * @property {boolean} [silent] - Logs every error instead of throwing it. What fails is skipped and the rest is bound; if 'upperMode' fails, nothing is bound.
 * @property {boolean} [internalSilent] - Same, only for the errors inside a namespace ('middleMode', 'lowerMode' or an invalid namespace).
 * @property {boolean} [symbol] - Allows symbol-keyed namespaces.
 * @property {boolean} [internalSymbol] - Allows symbol-keyed properties.
 * @property {boolean} [raw=false] - If true, bypasses the reserved property blacklist (Prototype Pollution protection). Default: false.
 */

/** @type {BindingTypes} */
let BindingSource = returnEmptyObject();

/**
 * Security: Reserved property blacklist.
 * Properties that cannot be injected, to prevent Prototype Pollution.
 * @type {Record<string|symbol, boolean>}
 */
// '__proto__' must be a computed key: as a literal key it would set the prototype instead of creating a property.
const GlobalReserved = Object.assign(returnEmptyObject(), { ['__proto__']: true, 'prototype': true, 'constructor': true });

/**
 * The ones that are reserved only in functions and classes.
 * @type {Record<string|symbol, boolean>}
 */
const FunctionReserved = Object.assign(returnEmptyObject(), { 'length': true, 'name': true, 'caller': true, 'arguments': true });

/** The errors created here, to tell them from the ones they are created for. */
const BindErrors = new WeakSet();

/** What has been bound in each namespace container (property -> value or getter), to tell it from what it had. */
const BoundMembers = new WeakMap();

/**
 * Configures the global source of dependencies.
 * Namespaces that already exist are merged too, into a new object: the new properties are added and the repeated ones replaced.
 * @param {BindingTypes} dataToMerge - The object, function or class dependencies to merge with global source.
 * @param {BindOptions} [options] - Configuration options.
 * @returns {BindingTypes} - The merged data.
 */
export function Registry(dataToMerge, options){
  options = isObject(options) ? options : {};
  if(isCorrect(dataToMerge)){
    for(let namespace of Reflect.ownKeys(dataToMerge)){
      if(!Object.prototype.propertyIsEnumerable.call(dataToMerge, namespace)){ continue; }
      try {
        const previous = hasOwn(BindingSource, namespace) ? BindingSource[namespace] : undefined;
        const source = dataToMerge[namespace];
        // The same object registered again is not copied: it stays connected to the one that the application has.
        const canMerge = previous !== source && isPlainObject(previous) && isPlainObject(source);
        setNamespace(BindingSource, namespace, (canMerge ? mergeNamespaces(previous, source) : source));
      }
      catch(e){
        BindError('Cannot register "' + String(namespace) + '": ' + errorReason(e), e, options);
      }
    }
  }
  else {
    BindError('Cannot register "' + typeof dataToMerge + '" types.', { name: 'Registry error' }, options);
  }
  return BindingSource;
}

/**
 * Configures the global source of dependencies.
 * If raw is false (default), the input object is sanitized by cloning it into a prototype-free container.
 * @param {BindingTypes} dataToBind - The object, function or class dependencies to replace the previous one.
 * @param {BindOptions} [options] - Configuration options.
 * @returns {BindingTypes} - The previous global source of dependencies.
 */
export function SetRegistry(dataToBind, options){
  let previousBindingSource = BindingSource;
  options = isObject(options) ? options : {};
  if(isCorrect(dataToBind)){
    if(options.raw === true){
      BindingSource = dataToBind;
    }
    else {
      // Copied one by one, so a dependency that fails is told apart: the registry changes when all are read.
      const copy = returnEmptyObject();
      for(let namespace of Reflect.ownKeys(dataToBind)){
        try {
          if(Object.prototype.propertyIsEnumerable.call(dataToBind, namespace)){ copy[namespace] = dataToBind[namespace]; }
        }
        catch(e){
          BindError('Cannot register "' + String(namespace) + '": ' + errorReason(e), e, options);
        }
      }
      BindingSource = copy;
    }
  }
  else {
    BindError('Cannot set registry with "' + typeof dataToBind + '" type.', { name: 'SetRegistry error' }, options);
  }
  return previousBindingSource;
}

/**
 * Resets the global source of dependencies.
 */
export function EmptyRegistry(){
  BindingSource = returnEmptyObject();
}

/**
 * Binds global source dependencies to the target object, function or class using a 3-level pipeline:
 * 1. upperMode (Target processing)
 * 2. middleMode (Namespace containers processing)
 * 3. lowerMode (Namespace property values processing)
 *
 * @param {any} target - The object, function or class to inject into.
 * @param {BindOptions} [options] - Configuration options.
 * @returns {any} - The transformed target.
 */
export function Bind(target, options){
  let defaults = {
    namespaces: null,
    upperMode: null,
    middleMode: null,
    lowerMode: null,
    silent: false,
    internalSilent: false,
    symbol: true,
    internalSymbol: true,
    raw: false
  };

  if(isObject(options)){
    if(isFn(options.upperMode)){ defaults.upperMode = options.upperMode; }
    if(isFn(options.middleMode)){ defaults.middleMode = options.middleMode; }
    if(isFn(options.lowerMode)){ defaults.lowerMode = options.lowerMode; }
    if(Array.isArray(options.namespaces)){ defaults.namespaces = options.namespaces; }
    if(options.silent === true){ defaults.silent = true; }
    if(options.internalSilent === true){ defaults.internalSilent = true; }
    if(options.symbol === false){ defaults.symbol = false; }
    if(options.internalSymbol === false){ defaults.internalSymbol = false; }
    if(options.raw === true){ defaults.raw = true; }
  }

  options = defaults;
  let internalOptions = Object.assign({}, options);

  delete options.internalSilent;
  delete options.internalSymbol;

  try {
    if(options.upperMode){ target = options.upperMode(target, Object.freeze(Object.assign(returnEmptyObject(), BindingSource))); }
    if(!isCorrect(target)){ target = returnEmptyObject(); }

    // If no 'options.namespaces' specified, bind everything found in the global source
    if(!options.namespaces){
      options.namespaces = Reflect.ownKeys(BindingSource);
    }

    for(let namespace of options.namespaces){
      try {
        // Dynamic contextual and global blacklist check
        if(isReserved(target, namespace, options)){ continue; }

        switch(typeof namespace){
          case 'string':
          case 'symbol':
            bindNamespace(target, BindingSource[namespace], namespace, internalOptions);
          break;
        }
      }
      catch(e){
        BindError('Binding error: ' + errorReason(e), e, options);
      }
    }
  }
  catch(e){
    BindError('Bind error: ' + errorReason(e), e, options);
  }

  return target;
}

/**
 * Internal utility to bind properties to a target namespace.
 * @param {any} target - The object, function or class to receive the bound properties.
 * @param {any} source - The global source namespace containing dependencies.
 * @param {string|symbol} namespace - The namespace (e.g., 'services').
 * @param {BindOptions} options - Configuration options.
 */
function bindNamespace(target, source, namespace, options){
  if(!isCorrect(source)){
    BindError('"' + String(namespace) + '" Unknown or undefined namespace source, must be "class", "object" or "function".', { name: 'Type validation' }, options);
    return;
  }

  let internalTarget;
  try {
    // Only own properties are reused: an inherited one (e.g. 'toString', 'constructor') is shared and must never be written to.
    const previous = hasOwn(target, namespace) ? target[namespace] : undefined;

    // A text or a number that the target has under that name can't hold the dependencies: it is replaced, like an empty value.
    if(options.middleMode || !isCorrect(previous) && !Array.isArray(previous)){
      const sourceMode = (options.middleMode || returnEmptyObject)(source, previous);
      Object.defineProperty(target, namespace, {
          value: (!isCorrect(sourceMode) ? returnEmptyObject() : sourceMode),
          writable: true,
          enumerable: true,
          configurable: true
      });
    }

    internalTarget = target[namespace];
  }
  catch(e){
    BindError('Namespace "' + String(namespace) + '" binding error: ' + errorReason(e), e, options);
    return;
  }

  // 'silent' stays: a property that fails is logged and the rest are still bound.
  let internalOptions = Object.assign(returnEmptyObject(), options);
  delete internalOptions.symbol;

  // The registered object itself is the container ('middleMode' returned it): it already has everything.
  if(internalTarget === source && !internalOptions.lowerMode){ return; }

  for(let internalNamespace of Reflect.ownKeys(source)){
    // Dynamic contextual and global blacklist check
    if(isReserved(source, internalNamespace, internalOptions)){ continue; }

    try {
      bindMember(internalTarget, internalNamespace, {
          value: (internalOptions.lowerMode ? internalOptions.lowerMode(source[internalNamespace], internalTarget[internalNamespace]) : source[internalNamespace]),
          writable: true,
          enumerable: true,
          configurable: true
      });
    }
    catch(e){
      BindError(('Namespaces: "' + String(namespace) + '" > "' + String(internalNamespace) + '" binding error: ' + errorReason(e)), e, internalOptions);
    }
  }

  if(isObject(source) && internalTarget !== source){
    bindInheritedMembers(internalTarget, source, namespace, internalOptions);
  }
}

/**
 * Binds the methods and accessors that a class instance inherits from its class, so it works as a namespace.
 * They run on the instance itself, aren't enumerable (like in the instance) and don't go through 'lowerMode'.
 * The ones that the container already has (a wrapper created by 'middleMode', a mock...) are left alone.
 * @param {any} target - The namespace container.
 * @param {any} source - The class instance.
 * @param {string|symbol} namespace - The namespace (e.g., 'services').
 * @param {BindOptions} options - Configuration options.
 */
function bindInheritedMembers(target, source, namespace, options){
  // Nothing can be added to a container that is frozen or sealed.
  if(!Object.isExtensible(target)){ return; }

  const seen = new Set(Reflect.ownKeys(source));
  for(let proto = Object.getPrototypeOf(source); proto !== null && !isObjectPrototype(proto); proto = Object.getPrototypeOf(proto)){
    for(let member of Reflect.ownKeys(proto)){
      if(member === 'constructor' || seen.has(member) || isReserved(source, member, options)){ continue; }
      seen.add(member);

      try {
        if(hasOwnVersion(target, member)){ continue; }

        const descriptor = Object.getOwnPropertyDescriptor(proto, member);
        if('value' in descriptor){
          // Read from the instance, which may be a Proxy that changes its methods.
          const value = source[member];
          bindMember(target, member, {
              // A class would lose its prototype and its static members.
              value: (isFn(value) && !isClass(value) ? value.bind(source) : value),
              writable: true,
              enumerable: false,
              configurable: true
          });
        }
        else {
          bindMember(target, member, {
              get: function(){ return source[member]; },
              set: descriptor.set ? function(value){ source[member] = value; } : undefined,
              enumerable: false,
              configurable: true
          });
        }
      }
      catch(e){
        BindError(('Namespaces: "' + String(namespace) + '" > "' + String(member) + '" binding error: ' + errorReason(e)), e, options);
      }
    }
  }
}

/**
 * Defines a property of a namespace container and remembers it.
 * @param {any} container
 * @param {string|symbol} member
 * @param {PropertyDescriptor} descriptor
 */
function bindMember(container, member, descriptor){
  Object.defineProperty(container, member, descriptor);
  if(!BoundMembers.has(container)){ BoundMembers.set(container, new Map()); }
  BoundMembers.get(container).set(member, descriptor.get || descriptor.value);
}

/**
 * Checks if the container has a member that was not bound here: its own, or inherited from its class.
 * The ones that every object has (e.g. 'toString') don't count.
 * @param {any} container
 * @param {string|symbol} member
 * @returns {boolean}
 */
function hasOwnVersion(container, member){
  for(let holder = container; holder !== null; holder = Object.getPrototypeOf(holder)){
    const descriptor = Object.getOwnPropertyDescriptor(holder, member);
    if(!descriptor){ continue; }
    if(holder !== container){ return !isObjectPrototype(holder); }

    const bound = BoundMembers.get(container);
    return !bound || !bound.has(member) || !Object.is(bound.get(member), descriptor.get || descriptor.value);
  }
  return false;
}

/**
 * Sets a namespace of the global source of dependencies.
 * @param {any} registry
 * @param {string|symbol} namespace
 * @param {any} value
 */
function setNamespace(registry, namespace, value){
  if(namespace === '__proto__'){
    // An assignment would replace the prototype of a registry that is an object of the application ('raw').
    Object.defineProperty(registry, namespace, { value: value, writable: true, enumerable: true, configurable: true });
  }
  else {
    registry[namespace] = value;
  }
}

/**
 * Joins two namespaces into a new one, so the registered objects are never modified. Accessors aren't run.
 * @param {any} previous
 * @param {any} source - Its properties replace the ones of 'previous'.
 * @returns {any}
 */
function mergeNamespaces(previous, source){
  const merged = returnEmptyObject();
  for(let origin of [previous, source]){
    for(let property of Reflect.ownKeys(origin)){
      const descriptor = Object.getOwnPropertyDescriptor(origin, property);
      Object.defineProperty(merged, property, 'value' in descriptor ? {
          value: origin[property],
          writable: true,
          enumerable: descriptor.enumerable,
          configurable: true
      } : {
          get: descriptor.get,
          set: descriptor.set,
          enumerable: descriptor.enumerable,
          configurable: true
      });
    }
  }
  return merged;
}

/**
 * Throws or logs a standardized error. The one that is thrown keeps in 'cause' the error it is created for.
 * @param {string} message - The error message.
 * @param {any} e - What was thrown originally, or an object with the name of the error.
 * @param {BindOptions} options - Configuration options.
 */
function BindError(message, e, options){
  const name = e && e.name;
  if(options.silent || options.internalSilent){
    return console.error((name ? name + ' ' : '') + message);
  }

  // An error of a namespace is created again on its way out of 'Bind()': the cause is still the first one.
  const cause = BindErrors.has(e) ? e.cause : e;
  let error = isError(cause) ? new Error(message, { cause }) : new Error(message);
  if(name){ error.name = name; }
  BindErrors.add(error);
  throw error;
}

/**
 * Describes what was thrown: anything can be, not only an Error.
 * @param {any} e
 * @returns {string}
 */
function errorReason(e){
  try {
    return (e && e.message) || String(e);
  }
  catch(_){
    // An object that can't be converted to a string.
    return Object.prototype.toString.call(e);
  }
}

/**
 * Checks if input is an error (from any realm).
 * @param {any} input
 * @returns {boolean}
 */
function isError(input){
  return input instanceof Error || Object.prototype.toString.call(input) === '[object Error]';
}

/**
 * Checks if input is a function.
 * @param {any} input
 * @returns {boolean}
 */
function isFn(input){
  return typeof input === 'function';
}

/**
 * Checks if input is a class.
 * @param {any} input
 * @returns {boolean}
 */
function isClass(input){
  try {
    return isFn(input) && /^class\b/.test(Function.prototype.toString.call(input));
  }
  catch(_){
    return false;
  }
}

/**
 * Checks if input is a plain object (excludes arrays and null).
 * @param {any} input
 * @returns {boolean}
 */
function isObject(input){
  return input && typeof input === 'object' && !Array.isArray(input);
}

/**
 * Checks if input is an object without a class of its own (from any realm).
 * @param {any} input
 * @returns {boolean}
 */
function isPlainObject(input){
  if(!isObject(input)){ return false; }
  const proto = Object.getPrototypeOf(input);
  return proto === null || isObjectPrototype(proto);
}

/**
 * Checks if input is the prototype that every object shares (the 'Object.prototype' of any realm).
 * @param {any} input
 * @returns {boolean}
 */
function isObjectPrototype(input){
  return Object.getPrototypeOf(input) === null && hasOwn(input, 'hasOwnProperty');
}

/**
 * Checks if the property belongs to the object itself.
 * @param {any} object
 * @param {string|symbol} property
 * @returns {boolean}
 */
function hasOwn(object, property){
  return Object.prototype.hasOwnProperty.call(object, property);
}

/**
 * Checks if input is correct data type for binding.
 * @param {any} input
 * @returns {boolean}
 */
function isCorrect(input){
  return isObject(input) || isFn(input);
}

/**
 * Factory function: creates a new completely empty object.
 * @returns {any}
 */
function returnEmptyObject(){
  return Object.create(null);
}

/**
 * Checks if the property is blacklisted, or is a symbol that the options leave out.
 * @param {any} source - The source being inspected.
 * @param {string|symbol} property - The property name.
 * @param {BindOptions} options - Configuration options.
 * @returns {boolean} - True if the property is reserved and should be ignored.
 */
function isReserved(source, property, options){
  // Check if symbols are restricted.
  if((options.symbol === false || options.internalSymbol === false) && typeof property === 'symbol'){ return true; }

  // 'raw' only bypasses the blacklist, never the symbol restrictions.
  if(options.raw){ return false; }

  // Block global properties regardless of type
  if(GlobalReserved[property]){ return true; }

  // Block specific properties of functions and classes, whatever their kind (async functions, generators...)
  return isFn(source) && !!FunctionReserved[property];
}