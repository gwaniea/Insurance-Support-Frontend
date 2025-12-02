<script setup lang="ts">
const props = withDefaults(defineProps<{
    id: string;
    label?: string | null;
    name?: string;
    modelValue: string | string[];
    multiple?: boolean;
    options?: string[];
}>(), {
    modelValue: '',
    multiple: false,
    options: undefined,
});

const emit = defineEmits(['update:modelValue'])
const handleInput = (e: Event) => {
    const target = e.target as HTMLSelectElement;
    if (!target) return;
    if (props.multiple) {
        const values = Array.from(target.selectedOptions).map(o => o.value);
        emit('update:modelValue', values);
    } else {
        emit('update:modelValue', target.value);
    }
}
</script>

<template>
  <div class="flex flex-col gap-2 w-full">
    <label
      v-if="label"
      :for="id"
      class="text-sm font-semibold text-gray-700 tracking-wide"
    >
      {{ label }}
    </label>
    <select
      :id="id"
      :name="name"
      :value="modelValue"
      :multiple="multiple"
      :disabled="disabled"
      @change="handleInput"
      class="px-4 py-3 pr-10 text-sm border-2 border-gray-200 rounded-xl bg-white transition-all duration-200 focus:outline-none focus:border-blue-500 focus:ring-4 focus:ring-blue-100 disabled:bg-gray-100 disabled:cursor-not-allowed hover:border-gray-300 appearance-none cursor-pointer"
      :style="{ backgroundImage: !multiple ? `url('data:image/svg+xml;charset=UTF-8,%3csvg xmlns=%27http://www.w3.org/2000/svg%27 viewBox=%270 0 24 24%27 fill=%27none%27 stroke=%27%23666%27 stroke-width=%272%27 stroke-linecap=%27round%27 stroke-linejoin=%27round%27%3e%3cpolyline points=%276 9 12 15 18 9%27%3e%3c/polyline%3e%3c/svg%3e')` : 'none', backgroundRepeat: 'no-repeat', backgroundPosition: 'right 0.75rem center', backgroundSize: '1.25rem' }"
    >
      <option v-if="placeholder && !multiple" value="" disabled selected>{{ placeholder }}</option>
      <template v-if="options">
        <option v-for="opt in options" :key="opt" :value="opt">{{ opt }}</option>
      </template>
      <slot />
    </select>
  </div>
</template>
