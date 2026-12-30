import { computed, nextTick, reactive, watchEffect } from 'vue';
import { DXObject } from 'dx-object-js';

// Read from Vue's object, write through DX Object.
const state = reactive({});
const form = DXObject(state, {
  onMutation: (path, value) => console.log('change:', path.join('.'), '=', value),
});

const city = computed(() => state.user?.city ?? '(none)');
watchEffect(() => console.log('render:', city.value));
// → render: (none)

form.user.city = 'Madrid'; // "user" didn't exist
// → change: user.city = Madrid
await nextTick();
// → render: Madrid

form.user.city = 'Sevilla';
// → change: user.city = Sevilla
await nextTick();
// → render: Sevilla
