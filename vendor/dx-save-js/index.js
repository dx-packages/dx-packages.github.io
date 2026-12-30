// DX Save: agnostic, asynchronous and reactive data persistence engine.

const DEFAULT_DELAY = 2000;
// Edits that never pause are saved anyway after this many times the delay.
const MAX_WAIT_FACTOR = 5;
const SYSTEM_FLAG = '__isSystemRollback';
// For how long (ms) a value written by the engine is recognised if the framework notifies it later.
const SYSTEM_WRITE_MEMORY = 100;
// The motor of the objects that a source function leaves out on purpose.
const NOT_PERSISTED = {};
// Up to how many places of a list are walked one by one, when it is shortened or rolled back.
const MAX_INDEX_WALK = 1000;

// ---------------------------------------------------------------------------
// Helpers
// ---------------------------------------------------------------------------

const noop = () => { };
const isObjectLike = (value) => value !== null && typeof value === 'object';
const hasOwn = (object, key) => Object.prototype.hasOwnProperty.call(object, key);
const errorMessage = (e) => {
    try {
        return (e && e.message) || String(e);
    }
    catch (_) {
        // Anything can be thrown, e.g. an object that can't be converted to a string.
        return Object.prototype.toString.call(e);
    }
};
// The intents are kept by property name: an index of a list may be notified as a number.
const propertyName = (property) => (typeof property === 'number' ? String(property) : property);
const normalizeDelay = (delay) => (Number.isFinite(delay) && delay >= 0 ? delay : DEFAULT_DELAY);
// Whether a key of a list is the index of an item.
const isIndex = (key) => String(key >>> 0) === key && (key >>> 0) !== 4294967295;

function assertFunction(name, fn) {
    if (typeof fn !== 'function') {
        throw new TypeError('DX Save: ' + name + ' expects a function.');
    }
}

function isMotor(candidate) {
    return isObjectLike(candidate) && typeof candidate.set === 'function' && typeof candidate.save === 'function';
}

/**
 * A persistence source is a motor, or a function that returns the motor of each object
 * (`null` for the ones that are not persisted). A function that fails or returns nothing
 * resolves to an invalid motor: the batch is rolled back instead of being reported as saved.
 */
async function resolveMotor(source, ...args) {
    if (typeof source !== 'function') {
        return source;
    }
    try {
        const motor = await source(...args);
        return motor === null ? NOT_PERSISTED : motor || {};
    }
    catch (e) {
        log('error', 'DX Save: the persistence source function failed:', errorMessage(e));
        return {};
    }
}

function isChanged({ value, previousValue }) {
    // Objects may have been mutated in place, so they can't be compared by reference.
    if (isObjectLike(value) && isObjectLike(previousValue)) {
        return true;
    }
    return !Object.is(value, previousValue);
}

// ---------------------------------------------------------------------------
// Logging (values are never logged, only property names and error messages)
// ---------------------------------------------------------------------------

let logger = { warn: (...args) => console.warn(...args), error: (...args) => console.error(...args) };

/**
 * Replaces the logger. Levels that are missing are silent; `null` silences everything.
 */
export function PersistenceSetLogger(custom) {
    logger = custom || {};
}

function log(level, ...args) {
    try {
        if (typeof logger[level] === 'function') {
            // Called as a method: the logger may be an instance of a class.
            const result = logger[level](...args);
            if (result && typeof result.then === 'function') {
                result.then(noop, noop);
            }
        }
    }
    catch (e) {
        // A broken logger must never break persistence.
    }
}

// ---------------------------------------------------------------------------
// System writes: values written by the engine itself (rollbacks, write-backs)
// must never be mistaken for user mutations by the reactive framework.
// ---------------------------------------------------------------------------

// The write that is taking place, for the frameworks that notify it at once.
let currentWrite = null;
// object -> property -> last write that was not notified at once: the framework may do it later.
const systemWrites = new WeakMap();

function systemWrite(object, property, value, remove = false) {
    const outerWrite = currentWrite;
    const write = { object, property, value, shown: value, notified: false };
    currentWrite = write;
    try {
        // Lets the listeners know too, and shows through any proxy of the object. The engine
        // can do without it: sealed objects and some frameworks (Svelte) don't accept it.
        Object.defineProperty(object, SYSTEM_FLAG, {
            value: true,
            writable: true,
            enumerable: false,
            configurable: true
        });
    }
    catch (e) { }
    try {
        if (remove) {
            // An empty place of a list: frameworks notify it as a change to undefined.
            delete object[property];
        }
        else {
            object[property] = value;
        }
    }
    finally {
        currentWrite = outerWrite;
        try {
            delete object[SYSTEM_FLAG];
        }
        catch (e) { }
    }
    if (write.notified) {
        return;
    }
    try {
        // A reactive object may show the value as a proxy, and notify that.
        write.shown = object[property];
    }
    catch (e) { }
    let writes = systemWrites.get(object);
    if (!writes) {
        writes = new Map();
        systemWrites.set(object, writes);
    }
    writes.set(property, write);
    const timer = setTimeout(function () {
        if (writes.get(property) === write) {
            writes.delete(property);
        }
    }, SYSTEM_WRITE_MEMORY);
    if (timer && typeof timer.unref === 'function') {
        timer.unref();
    }
}

const isWriting = (object) => currentWrite !== null && (currentWrite.object === object || hasOwn(object, SYSTEM_FLAG));

/**
 * Finds out whether a notification comes from a write of the engine (`own: true`). If it does
 * not, but the engine wrote something that the framework never notified, `write` is that write:
 * its value is the one that the property had before the edit.
 */
function readNotification(object, property, value, root = object) {
    if (property === SYSTEM_FLAG || typeof property === 'symbol') {
        // Symbol keys are never persisted: they are ignored, like the flag of the engine.
        return { own: true };
    }
    if (isWriting(object)) {
        if (currentWrite.property === property) {
            currentWrite.notified = true;
            return { own: true };
        }
        if (currentWrite.property === 'length') {
            // The items that shortening a list takes out.
            return { own: true };
        }
    }
    else if (root !== object && (isObjectLike(root) || typeof root === 'function') && isWriting(root) && isObjectLike(currentWrite.value)) {
        // Something inside the value that is being written to the root of the form. A text or a
        // number has nothing inside: then it is the app, that reacts to the write with an edit.
        return { own: true };
    }
    const writes = systemWrites.get(object);
    const write = writes && writes.get(property);
    if (!write) {
        return { own: false };
    }
    if (Object.is(write.value, value) || Object.is(write.shown, value)) {
        return { own: true };
    }
    // From this edit on, going back to that value is an edit too.
    writes.delete(property);
    return { own: false, write };
}

// ---------------------------------------------------------------------------
// Hooks: they observe persistence, they never influence it.
// ---------------------------------------------------------------------------

async function callHook(hooks, name, thisArg, ...args) {
    if (typeof hooks[name] !== 'function') {
        return;
    }
    try {
        await hooks[name].apply(thisArg, args);
    }
    catch (e) {
        log('warn', 'DX Save: "' + name + '" hook failed:', errorMessage(e));
    }
}

// ---------------------------------------------------------------------------
// Motor state: what the engine knows about each persistence target.
// ---------------------------------------------------------------------------

const motorStates = new WeakMap();

function motorState(motor) {
    let state = motorStates.get(motor);
    if (!state) {
        state = {
            // Settles when the last batch of this motor finishes.
            tail: Promise.resolve(),
            revertWarned: false
        };
        motorStates.set(motor, state);
    }
    return state;
}

/** Runs the batches of one motor one after another, whatever object they come from. */
function serialize(motor, job) {
    if (!isObjectLike(motor) || motor === NOT_PERSISTED) {
        return job();
    }
    const state = motorState(motor);
    const result = state.tail.then(job);
    state.tail = result.then(noop, noop);
    return result;
}

/**
 * Warns when two objects of the same form or class save the same property to one motor.
 * `owners` holds, for each motor, the last object that saved each property.
 */
function warnIfShared(owners, motor, object, properties) {
    // Only a diagnostic, and it must not keep the objects alive: skipped where WeakRef does not exist.
    if (typeof WeakRef !== 'function') return;
    let state = owners.get(motor);
    if (!state) {
        state = { byProperty: new Map(), warned: false };
        owners.set(motor, state);
    }
    for (const property of properties) {
        const owner = state.byProperty.get(property);
        const previousObject = owner && owner.deref();
        if (previousObject && previousObject !== object && !state.warned) {
            state.warned = true;
            log('warn', 'DX Save: different objects save "' + property + '" to the same persistence source, so they overwrite each other. '
                + 'If they are different records, use a function that returns the source of each object.');
        }
        state.byProperty.set(property, new WeakRef(object));
    }
}

// ---------------------------------------------------------------------------
// Intent queue: debounces mutations and serializes the saves of one object.
// ---------------------------------------------------------------------------

// Queues with edits that are waiting or being saved.
const activeQueues = new Set();
// object -> its active queues: one for each form or subscription that watches it.
const queuesByObject = new WeakMap();
const queuesOf = (object) => queuesByObject.get(object) || [];
// Intents of the items that did not exist in their list before the edit.
const newItems = new WeakSet();
// The lengths that a framework notified together with their previous value: see recordEnd().
const givenLengths = new WeakSet();
// Intents of the places of a list that the record has and were empty before the edit.
const emptyPlaces = new WeakSet();
// Intent -> the value that its edit gave, once it is sent: a handler or an upload may make another
// one of it for the record.
const editedValues = new WeakMap();
const editedValue = (intent) => (editedValues.has(intent) ? editedValues.get(intent) : intent.value);

// The edit that is being notified, and the queues that have been told it. A framework tells an edit,
// at once, to every form or subscription that watches the object: the ones that are not told it are
// not watching the object any more. `edit` counts them.
let edit = 0;
let editObject;
let editProperty;
let editValue;
let editFrom;
const editQueues = [];
let burstIsOpen = false;
// Intent -> the first and the last of the edits that it joins.
const firstEdits = new WeakMap();
const lastEdits = new WeakMap();
// The queues that have found, with this edit, that another one knows where the record of their list ends.
let followers = [];

function tellEdit(queue, object, property, value, from) {
    if (!burstIsOpen) {
        // What is notified in one go ends with it: the same edit may be made again later.
        burstIsOpen = true;
        Promise.resolve().then(closeBurst);
    }
    if (editObject !== object || editProperty !== property || !Object.is(editValue, value) || !Object.is(editFrom, from)
        || editQueues.indexOf(queue) !== -1) {
        // Another edit: the same one goes from the same value, and is told to each queue once.
        settleFollowers();
        edit++;
        editObject = object;
        editProperty = property;
        editValue = value;
        editFrom = from;
        editQueues.length = 0;
    }
    editQueues.push(queue);
}

function closeBurst() {
    burstIsOpen = false;
    settleFollowers();
    editObject = undefined;
    editValue = undefined;
    editFrom = undefined;
    editQueues.length = 0;
}

/**
 * Once an edit has been told to everyone: the queue that found that another one knows the record of
 * its list follows that one if nobody else was told the edit. It comes after it, as when a view is
 * closed and opened again, and both save the list to one record: they share what is known of it.
 */
function settleFollowers() {
    const found = followers;
    followers = [];
    if (editQueues.length !== 1) {
        // The form that knows the record is watching the list too, or others are: each one on its own.
        return;
    }
    for (const { queue, record } of found) {
        if (queue.record !== record) {
            const own = queue.record;
            if (record.end === undefined) {
                record.end = own.end;
            }
            if (own.unsaved !== undefined) {
                record.unsaved = record.unsaved || new Set();
                own.unsaved.forEach((index) => record.unsaved.add(index));
            }
            queue.record = record;
        }
    }
}

class IntentQueue {
    constructor(object, delay, getMotor, run) {
        this.object = object;
        this.delay = normalizeDelay(delay);
        this.getMotor = getMotor;
        this.run = run;
        this.pending = Object.create(null);
        this.pendingSince = null;
        this.timer = null;
        this.tail = Promise.resolve();
        // Until it is told its first edit: the object may show edits that another form is saving.
        this.isNew = true;
        // Its last edit, and the first one that is waiting: see tellEdit().
        this.toldAt = 0;
        this.since = 0;
        // Of a list: what is known of its record. `end` is its length, while the list has edits on
        // their way: it is read from the list when the first of them is notified, before it is
        // applied, and follows what is saved from then on. The forms that follow one another on the
        // list share it: see settleFollowers(). `unsaved` are the indexes of the added items whose
        // save failed and that could not be taken out, because other items came after them. The
        // record has nothing there. They leave with those items, unless one of them is saved first:
        // see settleUnsavedItems().
        this.record = { end: undefined, unsaved: undefined };
    }
    get recordEnd() {
        return this.record.end;
    }
    set recordEnd(end) {
        this.record.end = end;
    }
    get unsaved() {
        return this.record.unsaved;
    }
    set unsaved(unsaved) {
        this.record.unsaved = unsaved;
    }
    add(property, value, readPreviousValue, isNewItem) {
        let intent = this.pending[property];
        if (!intent) {
            // The first mutation of a batch captures the value to roll back to.
            intent = { previousValue: readPreviousValue() };
            this.pending[property] = intent;
            firstEdits.set(intent, edit);
            if (isNewItem) {
                newItems.add(intent);
            }
        }
        intent.value = value;
        lastEdits.set(intent, edit);
        this.isNew = false;
        this.toldAt = edit;
        this.activate();
        const now = Date.now();
        if (this.pendingSince === null) {
            this.pendingSince = now;
            this.since = this.toldAt;
        }
        const longestWait = Math.max(0, this.pendingSince + this.delay * MAX_WAIT_FACTOR - now);
        clearTimeout(this.timer);
        this.timer = setTimeout(() => this.flush(), Math.min(this.delay, longestWait));
    }
    activate() {
        activeQueues.add(this);
        const queues = queuesByObject.get(this.object);
        if (queues) {
            queues.add(this);
        }
        else {
            queuesByObject.set(this.object, new Set([this]));
        }
    }
    deactivate() {
        activeQueues.delete(this);
        const queues = queuesByObject.get(this.object);
        queues.delete(this);
        for (const other of queues) {
            if (other.record === this.record) {
                // A form that shares the record of the list still has edits on their way to it.
                return;
            }
        }
        // Nothing of the object is on its way any more: what its record holds is read again next time.
        this.recordEnd = undefined;
    }
    /**
     * Settles when the turn of its next batch comes: after its previous one, and after the ones that
     * the other forms or subscriptions of the object have asked to save, so that an older edit never
     * reaches a record after a newer one. The edits that another one is still waiting to save go
     * first when this one was not told them: they are older than the batch.
     */
    turn() {
        const before = [];
        for (const other of queuesOf(this.object)) {
            if (other !== this) {
                if (other.timer !== null && other.toldAt < this.since) {
                    other.flush();
                }
                before.push(other.tail);
            }
        }
        return before.length ? Promise.all(before.concat(this.tail)) : this.tail;
    }
    hasPending() {
        return Object.keys(this.pending).length > 0;
    }
    flush() {
        clearTimeout(this.timer);
        this.timer = null;
        // Batches of the same object or target never overlap: each one waits for the previous
        // save. The batch is taken only when its turn comes, so edits made while waiting are
        // merged into it and stay visible to the rollback of the save in flight.
        const tail = this.turn()
            .then(async () => {
                if (!this.hasPending()) {
                    return;
                }
                const motor = await this.getMotor();
                await serialize(motor, () => {
                    const batch = this.pending;
                    this.pending = Object.create(null);
                    this.pendingSince = null;
                    if (motor === NOT_PERSISTED) {
                        log('info', 'DX Save: not persisted, the source function returned null:', Object.keys(batch));
                        return undefined;
                    }
                    return this.run(batch, motor, this);
                });
            })
            .catch((e) => log('error', 'DX Save: unexpected persistence error:', errorMessage(e)))
            .then(() => {
                if (this.tail === tail && this.timer === null && !this.hasPending()) {
                    this.deactivate();
                }
            });
        this.tail = tail;
        return tail;
    }
}

/**
 * Returns the edit of a property that is still waiting to be saved, if there is one: in any of the
 * forms or subscriptions that watch the object.
 */
function waitingIntent(object, property) {
    for (const queue of queuesOf(object)) {
        if (queue.pending[property]) {
            return queue.pending[property];
        }
    }
    return undefined;
}

/** Whether an object has edits that are still waiting to be saved. */
function hasWaitingEdits(object) {
    for (const queue of queuesOf(object)) {
        if (queue.hasPending()) {
            return true;
        }
    }
    return false;
}

/**
 * Whether the edit that another form or subscription is waiting to save was made, all of it, after
 * the one that has been sent: that form was not told this one. It comes after the one that sent it,
 * as when a view is closed and opened again.
 */
const isLater = (waiting, intent) => firstEdits.get(waiting) > lastEdits.get(intent);

/**
 * Whether the edit that another form or subscription is waiting to save is the one that has been
 * sent, as both were notified of it: it ends in the same value, and was not made on top of it. It
 * may have started from another one, as a form that waits longer joins more edits.
 */
const isSameEdit = (waiting, intent) => !isLater(waiting, intent)
    && Object.is(waiting.value, editedValue(intent)) && !Object.is(waiting.previousValue, editedValue(intent));

/**
 * The edits of a property that are waiting to be saved and are newer than `intent`, the one of the
 * batch that `queue` has sent: its own, and the ones of another form or subscription that watches
 * the object, unless they are the same edit. That one was notified to both, and each of them saves
 * it on its own, to its own target.
 */
function newerIntents(object, property, intent, queue) {
    const newer = [];
    for (const other of queuesOf(object)) {
        const waiting = other.pending[property];
        if (waiting && (other === queue || intent === undefined || !isSameEdit(waiting, intent))) {
            newer.push(waiting);
        }
    }
    return newer;
}

/**
 * The forms or subscriptions whose waiting edit of a property was made right on top of `intent`,
 * the one of the batch that `queue` has sent. Among its own and the ones of the forms that were not
 * told that one, it is the first: the others were made on top of it, and follow it when it is saved
 * or fails. A form that was told the same edits has its own: the one that started from the value
 * that was sent.
 */
function queuesOnTop(object, property, intent, queue) {
    const queues = queuesOf(object);
    const isAfter = (other) => other === queue || isLater(other.pending[property], intent);
    let first = Infinity;
    for (const other of queues) {
        if (other.pending[property] !== undefined && isAfter(other)) {
            first = Math.min(first, firstEdits.get(other.pending[property]));
        }
    }
    const found = [];
    for (const other of queues) {
        const waiting = other.pending[property];
        if (waiting !== undefined
            && (isAfter(other) ? firstEdits.get(waiting) === first : Object.is(waiting.previousValue, editedValue(intent)))) {
            found.push(other);
        }
    }
    return found;
}

/**
 * The edit of a property that is waiting in `queue` or, if it has none, in a form that shares the
 * record of the list with it: see settleFollowers().
 */
function sharedIntent(queue, property) {
    const own = queue.pending[property];
    if (own !== undefined) {
        return own;
    }
    for (const other of queuesOf(queue.object)) {
        if (other.record === queue.record && other.pending[property] !== undefined) {
            return other.pending[property];
        }
    }
    return undefined;
}

/** The queues that have edits waiting for the record of the list of `queue`: itself too. */
function sharers(queue) {
    const found = [queue];
    for (const other of queuesOf(queue.object)) {
        if (other !== queue && other.record === queue.record) {
            found.push(other);
        }
    }
    return found;
}

/** What a form or subscription that has edits of a list on their way knows of its record, if one does. */
function knownRecord(list) {
    for (const queue of queuesOf(list)) {
        if (queue.recordEnd !== undefined) {
            return queue.record;
        }
    }
    return undefined;
}

/**
 * Forgets the edit of a list item that another form of the list is waiting to save too: the list no
 * longer shows it, and its length is taken from what it shows.
 */
function cancelSameEdits(list, property, queue) {
    for (const other of queuesOf(list)) {
        if (other !== queue && other.pending[property]) {
            delete other.pending[property];
            if (!other.hasPending()) {
                other.pendingSince = null;
            }
        }
    }
}

/**
 * Saves every waiting edit now, without waiting for its delay. Resolves when those saves and
 * the ones already in flight have finished (failed ones are rolled back as usual).
 */
export function PersistenceFlush() {
    return Promise.all([...activeQueues].map((queue) => queue.flush())).then(noop);
}

let unchangedWarned = false;

/**
 * Queues an edit. The previous value is read from the object, unless `options.previousValue`
 * gives it. If there is a write of the engine that was not notified (`unnotified`), the framework
 * joined it with this edit and doesn't know that value.
 */
function queueEdit(queue, object, property, value, options, unnotified, isPartOfEdit) {
    const isGiven = isObjectLike(options) && hasOwn(options, 'previousValue');
    const isList = Array.isArray(object);
    if (!isPartOfEdit) {
        tellEdit(queue, object, property, value, isGiven ? options.previousValue : object[property]);
    }
    if (isList && !isGiven && queue.recordEnd === undefined) {
        // Its first edit, which is not applied yet: the list is still as its record. But it may show
        // edits of another form that are on their way: that one knows where the record ends. A form
        // that is new to the list takes it from there. If that one is not told this edit, this form
        // follows it from here on: see settleFollowers().
        const known = knownRecord(object);
        queue.recordEnd = known !== undefined && queue.isNew ? known.end : object.length;
        if (known !== undefined) {
            followers.push({ queue, record: known });
        }
    }
    if (isList && property === 'length') {
        // Shortening a list takes items out without notifying it: they are edits too, as with splice().
        // A list takes a text, a boolean or null as a number.
        const length = value === null || typeof value === 'string' || typeof value === 'boolean' ? Number(value) : value;
        const end = object.length;
        if (!Number.isInteger(length) || length < 0) {
            // Not a length: the list is going to refuse it.
        }
        else if (end - length <= MAX_INDEX_WALK) {
            for (let index = length; index < end; index++) {
                if (index in object) {
                    queueEdit(queue, object, String(index), undefined, undefined, undefined, true);
                }
            }
        }
        else {
            // Too many to go one by one: through its keys, as a list may have a few items and a huge length.
            for (const key of Object.keys(object)) {
                if (isIndex(key) && (key >>> 0) >= length) {
                    queueEdit(queue, object, key, undefined, undefined, undefined, true);
                }
            }
        }
    }
    const isEmptyPlace = isList && !isGiven && isIndex(property) && !(property in object) && queue.pending[property] === undefined;
    queue.add(property, value, () => {
        if (isGiven) {
            return unnotified ? unnotified.value : options.previousValue;
        }
        const current = object[property];
        // The length of a list has already changed when adding an item notifies it.
        const isLength = isList && property === 'length';
        if (!unchangedWarned && !isLength && !isObjectLike(value) && Object.is(current, value)) {
            unchangedWarned = true;
            log('warn', 'DX Save: "' + property + '" already had the notified value, so there is nothing to save. '
                + 'If it did change, notify before applying the value or pass { previousValue }.');
        }
        return current;
    }, isList && isIndex(property) && (isGiven ? options.previousValue === undefined : !(property in object)) && !isPlaceOfRecord(queue, property));
    if (isList && isGiven && property === 'length') {
        givenLengths.add(queue.pending.length);
    }
    if (isEmptyPlace && !newItems.has(queue.pending[property])) {
        emptyPlaces.add(queue.pending[property]);
    }
}

// ---------------------------------------------------------------------------
// Persistence engine
// ---------------------------------------------------------------------------

let PersistenceInternalHandlers = {
    'Upload': async function () { throw new Error('DX Save: initialize with PersistenceInternalHandlerSet("Upload", fn)'); }
};

export function PersistenceInternalHandlerSet(handler, fn) {
    assertFunction('PersistenceInternalHandlerSet', fn);
    PersistenceInternalHandlers[handler] = fn;
}

function fileExtension(file) {
    const fromName = typeof file.name === 'string' && file.name.includes('.') ? file.name.split('.').pop() : '';
    // e.g. "text/csv;charset=utf-8" is csv and "image/svg+xml" is svg.
    const fromType = typeof file.type === 'string' && file.type.includes('/') ? file.type.split('/')[1].split(/[;+]/)[0].trim() : '';
    return (fromName || fromType).toLowerCase() || undefined;
}

async function uploadFile(property, intent, motor) {
    const value = intent.value;
    if (value === null || value === undefined) {
        // The file was removed: there is nothing to upload, the empty value is saved as it is.
        return;
    }
    let blob;
    let format;
    let webPath;
    if (typeof Blob === 'function' && value instanceof Blob && value.size) {
        blob = value;
        format = fileExtension(blob);
    }
    else if (value.webPath && value.format) {
        webPath = value.webPath;
        format = value.format;
        const response = await fetch(webPath);
        if (!response.ok) {
            throw new Error('Could not fetch "' + webPath + '" (HTTP ' + response.status + ').');
        }
        blob = await response.blob();
    }
    else if (value.files && value.files.length && value.files[0].name && value.files[0].size) {
        blob = value.files[0];
        format = value.format || fileExtension(blob);
    }
    else {
        throw new Error('File is incompatible for uploading.');
    }
    if (motor && typeof motor.upload === 'function') {
        intent.value = await motor.upload(blob, format, property);
    }
    else {
        intent.value = await PersistenceInternalHandlers.Upload(format ? property + '.' + format : property, blob);
    }
    if (webPath) {
        intent.maskValue = { url: webPath };
    }
}

function hasHandler(property, handlers) {
    return hasOwn(handlers, property) && typeof handlers[property] === 'function';
}

function isImage(property, handlers) {
    const images = handlers.images;
    return isObjectLike(images) && Array.isArray(images.properties) && images.properties.includes(property);
}

async function applyHandler(property, intent, handlers, motor) {
    if (hasHandler(property, handlers)) {
        log('info', 'DX Save: running handler for', property);
        intent.value = await handlers[property](intent.value, intent.previousValue, intent);
    }
    else if (isImage(property, handlers)) {
        log('info', 'DX Save: uploading file for', property);
        await uploadFile(property, intent, motor);
    }
}

/** Tells the motor to forget the values that were `set()` but not saved. */
async function revertMotor(motor) {
    if (typeof motor.revert !== 'function') {
        const state = motorState(motor);
        if (!state.revertWarned) {
            state.revertWarned = true;
            log('warn', 'DX Save: the persistence source has no revert(). If it keeps the values that were set(), the next save will send the ones that failed.');
        }
        return;
    }
    try {
        await motor.revert();
    }
    catch (e) {
        log('warn', 'DX Save: persistence source revert failed:', errorMessage(e));
    }
}

function writeBack(object, properties, saveIntents, queue) {
    const isList = Array.isArray(object);
    const unsaved = queue.unsaved;
    if (unsaved !== undefined) {
        // What has just been saved is in the record now.
        for (const property of properties) {
            unsaved.delete(property);
        }
    }
    for (const property of properties) {
        const intent = saveIntents[property];
        const next = intent.maskValue !== undefined ? intent.maskValue : intent.value;
        if (sharedIntent(queue, property) !== undefined || newerIntents(object, property, intent, queue).length) {
            // A newer edit is already queued, here or in another form of the object: writing the
            // older value would clobber it, but a failure of the edit that was made on top of this
            // one must roll back to the value that was really persisted.
            for (const other of queuesOnTop(object, property, intent, queue)) {
                const waiting = other.pending[property];
                const isShared = other.record === queue.record;
                // In a list, that is nothing when the length that went with the item has left it out
                // of the record: a form that follows this one had already taken it out.
                const isLeftOut = isShared && isList && isIndex(property) && !isPlaceOfRecord(queue, property);
                waiting.previousValue = isLeftOut ? undefined : next;
                if (isShared && intent.value !== undefined && !isLeftOut) {
                    // The record of a list has that item now: what is waiting for its place is not an addition.
                    newItems.delete(waiting);
                }
            }
            continue;
        }
        if (isList && property === 'length') {
            // It follows the items: the list may have others by now, waiting to be saved.
            continue;
        }
        try {
            if (!Object.is(object[property], next)) {
                systemWrite(object, property, next);
            }
        }
        catch (e) {
            log('error', 'DX Save: could not write back "' + property + '":', errorMessage(e));
        }
    }
}

/**
 * Takes out of a list the items that a failed save added to its end: undefined can't stay in their
 * place. The ones that an earlier rollback could not take out leave with them.
 */
function removeNewItems(list, properties, saveIntents, queue) {
    const failed = new Set(properties);
    const unsaved = queue.unsaved;
    // The empty places that the record does not have leave with the items around them, unless the
    // list is waiting to be told its length.
    const end = sharedIntent(queue, 'length') !== undefined ? undefined : queue.recordEnd;
    const leaves = (last) => {
        const isNew = (failed.has(last) && newItems.has(saveIntents[last])) || (unsaved !== undefined && unsaved.has(last));
        const isEmpty = end !== undefined && (last >>> 0) >= end && list[last] === undefined;
        return (isNew || isEmpty) && newerIntents(list, last, saveIntents[last], queue).length === 0;
    };
    let length = list.length;
    if (end !== undefined && length - end > MAX_INDEX_WALK) {
        // Too many to go one by one: through the places that hold something, as a list may have a
        // few items and a huge length. The empty ones between them leave with them.
        length = end;
        for (const index of filledPlaces(list, end)) {
            if (!leaves(String(index))) {
                length = index + 1;
                break;
            }
        }
    }
    while (length > 0 && leaves(String(length - 1))) {
        length--;
    }
    if (length < list.length) {
        systemWrite(list, 'length', length);
    }
}

/** The places of a list from `start` on that hold an item or that an edit is waiting for, from the last one. */
function filledPlaces(list, start) {
    const places = new Set();
    const count = (key) => {
        if (isIndex(key) && (key >>> 0) >= start) {
            places.add(key >>> 0);
        }
    };
    Object.keys(list).forEach(count);
    for (const queue of queuesOf(list)) {
        Object.keys(queue.pending).forEach(count);
    }
    return [...places].sort((a, b) => b - a);
}

const isLength = (value) => Number.isInteger(value) && value >= 0;

/** Whether the record of a list has that place, as far as it is known: an empty one too. */
function isPlaceOfRecord(queue, property) {
    const end = queue.recordEnd;
    return end !== undefined && isIndex(property) && (property >>> 0) < end;
}

/** The edits that are waiting for places that the record of a list does not have are additions. */
function markAddedItems(queue) {
    for (const { pending } of sharers(queue)) {
        for (const property of Object.keys(pending)) {
            if (isIndex(property) && !isPlaceOfRecord(queue, property)) {
                newItems.add(pending[property]);
            }
        }
    }
}

/**
 * Where a list ends without the empty places that it has from `start` on. Through its keys: a list
 * may have a few items and a huge length.
 */
function endOfItems(list, start) {
    let end = start;
    for (const key of Object.keys(list)) {
        if (isIndex(key) && (key >>> 0) >= end) {
            end = (key >>> 0) + 1;
        }
    }
    return end;
}

/**
 * Where the items end that a list no longer has and its record still does: the ones whose removal
 * is waiting to be saved, or has just been refused by the target.
 */
function endOfRemovedItems(queue, failed, saveIntents) {
    const unsaved = queue.unsaved;
    let end = 0;
    const count = (property, intent) => {
        if (isIndex(property) && (property >>> 0) >= end && !newItems.has(intent) && !(unsaved !== undefined && unsaved.has(property))) {
            end = (property >>> 0) + 1;
        }
    };
    for (const property of failed) {
        count(property, saveIntents[property]);
    }
    for (const { pending } of sharers(queue)) {
        for (const property of Object.keys(pending)) {
            count(property, pending[property]);
        }
    }
    return end;
}

/**
 * The length of the record of a list before the batch that is being sent. A framework that notifies
 * after applying shows the list already changed: there it is the length that it gave or, without
 * one, the list without the items that the batch adds to its end and with the ones that it takes out.
 */
function recordEnd(list, saveIntents, queue) {
    let end = queue.recordEnd;
    if (end === undefined) {
        const intent = saveIntents.length;
        if (intent !== undefined && givenLengths.has(intent) && isLength(intent.previousValue)) {
            end = intent.previousValue;
        }
        else {
            end = Math.max(list.length, endOfRemovedItems(queue, Object.keys(saveIntents), saveIntents));
            while (end > 0 && saveIntents[end - 1] !== undefined && newItems.has(saveIntents[end - 1])) {
                end--;
            }
        }
        queue.recordEnd = end;
    }
    return end;
}

/** The length that the record of a list gets to by the items that are set, from the one it had. */
function lengthBySets(length, properties, saveIntents) {
    for (const property of properties) {
        if (isIndex(property) && (property >>> 0) >= length && saveIntents[property].value !== undefined) {
            length = (property >>> 0) + 1;
        }
    }
    return length;
}

/**
 * Whether the items that are set empty a place from `length` on. The record does not have that place,
 * and a target may count it when it is told: only its length says where the record ends then.
 */
function emptiesPlaces(length, properties, saveIntents) {
    return properties.some((property) => isIndex(property) && (property >>> 0) >= length && saveIntents[property].value === undefined);
}

/**
 * The length of a list for its record: without the added items at its end that the record does not
 * have, because they are still waiting to be saved or their save failed, and with the ones that were
 * taken out of its end while the record still has them. `saveIntents` is the batch that is being
 * sent, and `failed` the properties of it that the target has refused.
 */
function recordLength(list, failed, saveIntents, queue) {
    const unsaved = queue.unsaved;
    let length = Math.max(list.length, endOfRemovedItems(queue, failed, saveIntents));
    while (length > 0) {
        const last = String(length - 1);
        const intent = saveIntents[last];
        const isRefused = failed.indexOf(last) !== -1;
        const waiting = sharedIntent(queue, last);
        const isSent = intent !== undefined && !isRefused && isChanged(intent);
        // What a newer edit has put in a place that this batch empties, or that the record does not
        // have and this batch does not fill, is not in the record: it counts before what the batch
        // sends for that place.
        const isEmptied = isSent && intent.value === undefined;
        const isAddedSince = waiting !== undefined && (isEmptied || (newItems.has(waiting) && !isSent));
        if (isSent && !isAddedSince) {
            // It is on its way to the record with this batch.
            break;
        }
        const isMissing = isAddedSince
            || (unsaved !== undefined && unsaved.has(last))
            || (isRefused && newItems.has(intent));
        if (!isMissing) {
            break;
        }
        length--;
    }
    return length;
}

function rollback(object, properties, saveIntents, queue) {
    const isList = Array.isArray(object);
    if (isList) {
        try {
            removeNewItems(object, properties, saveIntents, queue);
        }
        catch (e) {
            log('error', 'DX Save: could not roll back the items added to a list:', errorMessage(e));
        }
    }
    // Undone from the last one to the first.
    for (const property of [...properties].reverse()) {
        const intent = saveIntents[property];
        if (newerIntents(object, property, intent, queue).length) {
            for (const other of queuesOnTop(object, property, intent, queue)) {
                const waiting = other.pending[property];
                // The user already edited this property again: keep their value, but
                // make sure a failure of that newer edit rolls back to the persisted one.
                waiting.previousValue = intent.previousValue;
                // The same with a list item: it is new only if it was before both edits.
                if (newItems.has(intent)) {
                    newItems.add(waiting);
                }
                else {
                    newItems.delete(waiting);
                }
                if (emptyPlaces.has(intent)) {
                    emptyPlaces.add(waiting);
                }
                else {
                    emptyPlaces.delete(waiting);
                }
            }
            continue;
        }
        if (isList && property === 'length') {
            // It follows the items, which are put back one by one.
            continue;
        }
        if (isList && isIndex(property)) {
            cancelSameEdits(object, property, queue);
        }
        const unsaved = queue.unsaved;
        if (newItems.has(intent)) {
            if (property in object) {
                // Other items are after it. It leaves with them if they are taken out too; if
                // they stay, so does it, and that is reported then.
                if (unsaved === undefined) {
                    queue.unsaved = new Set([property]);
                }
                else {
                    unsaved.add(property);
                }
            }
            continue;
        }
        if (unsaved !== undefined && unsaved.has(property) && !(property in object)) {
            // An item that never was saved has just been taken out: neither was its previous value.
            continue;
        }
        try {
            if (!emptyPlaces.has(intent)) {
                systemWrite(object, property, intent.previousValue);
            }
            else if (property in object) {
                systemWrite(object, property, undefined, true);
            }
        }
        catch (e) {
            log('error', 'DX Save: could not roll back "' + property + '":', errorMessage(e));
        }
    }
}

/**
 * Once a batch is over, decides about the added items that could not be taken out of a list. The
 * ones that are being edited again follow that edit. The ones at the end leave now. The ones that
 * have something of the record after them stay for good, as one more item of the list, and that is
 * reported. The others wait for what is after them.
 */
function settleUnsavedItems(list, queue) {
    const unsaved = queue.unsaved;
    let refusal;
    try {
        removeNewItems(list, [], {}, queue);
    }
    catch (e) {
        // The list refuses to get shorter: that is why its items stay.
        refusal = errorMessage(e);
    }
    // What the record has of the list ends here. With no other edit on its way, nothing is left to wait for.
    const end = queue.recordEnd;
    const isWaiting = sharers(queue).some((other) => other.hasPending());
    const length = !isWaiting ? list.length : end !== undefined ? end : recordLength(list, [], {}, queue);
    for (const index of unsaved) {
        if (sharedIntent(queue, index)) {
            continue;
        }
        if (!(index in list) || waitingIntent(list, index)) {
            // Taken out, or what the user has made of it is with another form of the list now.
            unsaved.delete(index);
        }
        else if (Number(index) < length) {
            unsaved.delete(index);
            if (refusal === undefined) {
                log('error', 'DX Save: could not roll back "' + index + '": the list has other items after it.');
            }
            else {
                log('error', 'DX Save: could not roll back "' + index + '":', refusal);
            }
        }
    }
    if (unsaved.size === 0) {
        queue.unsaved = undefined;
    }
}

/**
 * Once nothing of a list is waiting to be saved, it ends where its record does: the empty places at
 * its end that the record does not have leave, and the ones that it has and the list lost come back.
 * The items are another matter: they have been put back or taken out one by one.
 */
function matchRecordEnd(list, queue) {
    const end = queue.recordEnd;
    if (end === undefined || hasWaitingEdits(list)) {
        return;
    }
    const length = list.length > end ? endOfItems(list, end) : end;
    if (length !== list.length) {
        try {
            systemWrite(list, 'length', length);
        }
        catch (e) {
            log('error', 'DX Save: could not roll back the length of a list:', errorMessage(e));
        }
    }
}

/**
 * `owners` is for `warnIfShared()`; null when a function chooses the motor of each object. `queue`
 * is the one that sends the batch: it knows what is still waiting, and what the record of a list holds.
 */
async function PersistenceInternalHandler(saveIntents, motor, object, handlers, hooks, owners, queue) {
    const properties = Object.keys(saveIntents);
    log('info', 'DX Save: save intent for', properties);
    const hasMotor = motor !== undefined && motor !== null;
    const motorIsValid = isMotor(motor);
    if (!hasMotor) {
        log('warn', 'DX Save: no persistence source available, changes are not persisted.');
    }
    else if (!motorIsValid) {
        log('error', 'DX Save: the persistence source must implement set() and save().');
    }
    else if (owners) {
        warnIfShared(owners, motor, object, properties);
    }
    const isList = Array.isArray(object);
    let toSave = [];
    let notToSave = [];
    const send = async (property, intent) => {
        if (hasMotor && !motorIsValid) {
            notToSave.push(property);
            return;
        }
        let stage = 'handler';
        try {
            editedValues.set(intent, intent.value);
            await applyHandler(property, intent, handlers, motor);
            stage = 'set';
            if (motorIsValid) {
                await motor.set(property, intent.value);
            }
            toSave.push(property);
        }
        catch (e) {
            log('error', 'DX Save: "' + property + '" ' + stage + ' error:', errorMessage(e));
            notToSave.push(property);
        }
    };
    for (const property of properties) {
        const intent = saveIntents[property];
        if (!(isList && property === 'length') && isChanged(intent)) {
            await send(property, intent);
        }
    }
    let end;
    if (isList) {
        // The length follows the items, whatever was notified: a rollback may have changed the list
        // since then. It is sent after them, and only when they don't leave the record with it, or
        // when that can't be known: an item that never was saved has been taken out.
        end = recordEnd(object, saveIntents, queue);
        const length = recordLength(object, notToSave, saveIntents, queue);
        const notified = saveIntents.length;
        const lengthByItems = lengthBySets(end, toSave, saveIntents);
        if (length !== lengthByItems || emptiesPlaces(lengthByItems, toSave, saveIntents)) {
            const intent = notified || {};
            intent.previousValue = end;
            intent.value = length;
            saveIntents.length = intent;
            await send('length', intent);
        }
        else if (notified !== undefined) {
            // Not sent, but the hooks are told: the length that the record had and the one that it gets.
            notified.previousValue = end;
            notified.value = length;
        }
    }
    if (toSave.length) {
        callHook(hooks, 'preUpdate', object, [...toSave], [...notToSave]);
        try {
            if (motorIsValid) {
                await motor.save();
            }
        }
        catch (e) {
            log('error', 'DX Save: persistence save error:', errorMessage(e));
            await revertMotor(motor);
            notToSave = toSave.concat(notToSave);
            toSave = [];
        }
    }
    if (toSave.length) {
        log('info', 'DX Save: values updated:', toSave);
        if (isList) {
            const sent = toSave.indexOf('length') !== -1 ? saveIntents.length.value : undefined;
            queue.recordEnd = isLength(sent) ? sent : lengthBySets(end, toSave, saveIntents);
            markAddedItems(queue);
        }
        writeBack(object, toSave, saveIntents, queue);
        callHook(hooks, 'updated', object, toSave, Object.assign({}, saveIntents));
    }
    if (notToSave.length) {
        log('warn', 'DX Save: values NOT updated:', notToSave);
        rollback(object, notToSave, saveIntents, queue);
    }
    if (queue.unsaved !== undefined) {
        settleUnsavedItems(object, queue);
    }
    if (isList) {
        matchRecordEnd(object, queue);
    }
    if (notToSave.length) {
        // Once the rollback is over: a list has its length back by now.
        callHook(hooks, 'notUpdated', object, notToSave, Object.assign({}, saveIntents));
    }
}

// ---------------------------------------------------------------------------
// PersistenceReactive: watches every instance of a reactive class
// ---------------------------------------------------------------------------

let PersistenceReactiveFn = function () { throw new Error('DX Save: initialize with PersistenceReactiveSetFn(fn)'); };
export function PersistenceReactiveSetFn(fn) {
    assertFunction('PersistenceReactiveSetFn', fn);
    PersistenceReactiveFn = fn;
    unchangedWarned = false;
}

let PersistenceReactiveSource = {};
export function PersistenceReactiveSetSource(source) {
    if (!isObjectLike(source)) {
        throw new TypeError('DX Save: PersistenceReactiveSetSource expects an object.');
    }
    PersistenceReactiveSource = source;
}

export function PersistenceReactive(className, handlers = {}, hooks = {}, delay = DEFAULT_DELAY) {
    handlers = handlers || {};
    hooks = hooks || {};
    // One queue per instance: edits of different objects never get mixed.
    const queues = new WeakMap();
    const owners = new WeakMap();
    const unsubscribe = PersistenceReactiveFn(className, function (property, value, options) {
        try {
            if (!isObjectLike(this)) {
                throw new Error('the reactive callback must be called with the mutated object as "this".');
            }
            property = propertyName(property);
            const { own, write } = readNotification(this, property, value);
            if (own) {
                return true;
            }
            let queue = queues.get(this);
            if (!queue) {
                queue = new IntentQueue(
                    this,
                    delay,
                    () => resolveMotor(PersistenceReactiveSource[className], this),
                    (batch, motor, sender) => PersistenceInternalHandler(
                        batch, motor, this, handlers, hooks,
                        typeof PersistenceReactiveSource[className] === 'function' ? null : owners, sender
                    )
                );
                queues.set(this, queue);
            }
            queueEdit(queue, this, property, value, options, write);
        }
        catch (e) {
            log('error', 'DX Save: PersistenceReactive error:', errorMessage(e));
            return false;
        }
        return true;
    });
    return typeof unsubscribe === 'function' ? unsubscribe : undefined;
}

// ---------------------------------------------------------------------------
// PersistenceForm: auto-saves a form bound to one persistence target
// ---------------------------------------------------------------------------

let PersistenceFormFn = function () { throw new Error('DX Save: initialize with PersistenceFormSetFn(fn)'); };
export function PersistenceFormSetFn(fn) {
    assertFunction('PersistenceFormSetFn', fn);
    PersistenceFormFn = fn;
    unchangedWarned = false;
}

export function PersistenceForm(handlers = {}, hooks = {}, delay = DEFAULT_DELAY) {
    handlers = handlers || {};
    hooks = hooks || {};
    const hasMotorFunction = typeof handlers.target === 'function';
    if (!hasMotorFunction && !isMotor(handlers.target)) {
        throw new TypeError('DX Save: PersistenceForm requires handlers.target implementing set() and save(), or a function that returns it.');
    }
    // A target function is not the handler of a property called "target".
    const propertyHandlers = hasMotorFunction ? { ...handlers, target: undefined } : handlers;
    // One queue per mutated object, so nested objects of a form are saved independently.
    const queues = new WeakMap();
    const owners = hasMotorFunction ? null : new WeakMap();
    let persistenceForm;
    persistenceForm = PersistenceFormFn(async function (property, value, object, root, options) {
        if (!isObjectLike(object)) {
            log('error', 'DX Save: PersistenceForm error: the mutated object is missing.');
            return false;
        }
        property = propertyName(property);
        const { own, write } = readNotification(object, property, value, root);
        if (own) {
            return true;
        }
        // The form may be edited while it is being created: it is not known yet.
        const form = persistenceForm === undefined ? root : persistenceForm;
        // Everything up to queue.add() runs synchronously: the framework applies the new
        // value as soon as this callback yields, and slow async hooks must not reorder edits.
        const preMutation = callHook(hooks, 'preMutation', form, property, value, object, root);
        let accepted = true;
        try {
            let queue = queues.get(object);
            if (!queue) {
                queue = new IntentQueue(
                    object,
                    delay,
                    () => resolveMotor(handlers.target, object, root),
                    (batch, motor, sender) => PersistenceInternalHandler(batch, motor, object, propertyHandlers, hooks, owners, sender)
                );
                queues.set(object, queue);
            }
            queueEdit(queue, object, property, value, options, write);
        }
        catch (e) {
            log('error', 'DX Save: PersistenceForm error:', errorMessage(e));
            accepted = false;
        }
        await preMutation;
        await callHook(hooks, 'postMutation', form, property, value, object, root);
        return accepted;
    });
    return persistenceForm;
}
