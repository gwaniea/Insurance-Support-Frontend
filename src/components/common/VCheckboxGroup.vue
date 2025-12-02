<script setup lang="ts">
import { computed } from 'vue';

interface Props {
  id: string;
  label?: string | null;
  modelValue: string[];
  options: string[];
  required?: boolean;
}

const props = withDefaults(defineProps<Props>(), {
  modelValue: () => [],
  options: () => [],
  label: null,
  required: false,
});

const emit = defineEmits(['update:modelValue']);

const selectedOptions = computed({
  get: () => props.modelValue,
  set: (values) => {
    emit('update:modelValue', values);
  },
});
</script>

<template>
  <div class="flex flex-col gap-2 w-full">
    <label
      v-if="label"
      class="text-sm font-semibold text-gray-700 tracking-wide"
      :for="id"
    >
      {{ label }}
      <span v-if="required" class="text-red-500">*</span> </label>
    <div
      :id="id"
      class="flex flex-wrap gap-3 p-4 border-2 border-gray-200 rounded-xl bg-gradient-to-br from-gray-50 to-blue-50/30"
    >
      <label
        v-for="opt in options"
        :key="opt"
        class="inline-flex items-center gap-2.5 px-4 py-2.5 cursor-pointer rounded-lg bg-white border-2 border-gray-200 hover:border-blue-400 hover:shadow-md transition-all duration-200 group"
      >
        <input
          type="checkbox"
          :id="`${id}-${opt}`"
          :value="opt"
          v-model="selectedOptions"
          class="w-4 h-4 rounded border-gray-300 text-blue-600 focus:ring-2 focus:ring-blue-500 focus:ring-offset-0 cursor-pointer transition-all"
        />
        <span class="text-sm font-medium text-gray-700 group-hover:text-blue-700 transition-colors">
          {{ opt }}
        </span>
      </label>
    </div>
  </div>
</template>
