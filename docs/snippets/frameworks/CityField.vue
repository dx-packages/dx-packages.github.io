<script setup>
import { reactive } from 'vue';
import { DXObject } from 'dx-object-js';

const state = reactive({});
const form = DXObject(state);
</script>

<template>
  <input
    :value="state.user?.city"
    @input="form.user.city = $event.target.value"
  />
  <p>{{ state.user?.city ?? 'No city yet' }}</p>
</template>
