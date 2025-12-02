<script setup lang="ts">
import { defineProps, defineEmits } from 'vue'

interface Option {
  value: string | number
  label: string
}

const props = defineProps<{
  options: Option[],
  modelValue: string | number
  label: String,
  placeholder: String
}>()
const emit = defineEmits(['update:modelValue'])

function onChange(e: Event) {
  emit('update:modelValue', (e.target as HTMLSelectElement).value)
}
</script>

<template>
  <div class="relative inline-block">
    <label v-if="label" class="block text-sm font-semibold text-gray-700 tracking-wide mb-2">
      {{ label }}
    </label>
    <select
      :value="modelValue"
      @change="onChange"
      class="px-4 py-2.5 pr-10 text-sm border-2 border-gray-200 rounded-xl bg-white transition-all duration-200 focus:outline-none focus:border-blue-500 focus:ring-4 focus:ring-blue-100 hover:border-gray-300 appearance-none cursor-pointer min-w-[150px]"
      :style="{ backgroundImage: `url('data:image/svg+xml;charset=UTF-8,%3csvg xmlns=%27http://www.w3.org/2000/svg%27 viewBox=%270 0 24 24%27 fill=%27none%27 stroke=%27%23666%27 stroke-width=%272%27 stroke-linecap=%27round%27 stroke-linejoin=%27round%27%3e%3cpolyline points=%276 9 12 15 18 9%27%3e%3c/polyline%3e%3c/svg%3e')`, backgroundRepeat: 'no-repeat', backgroundPosition: 'right 0.75rem center', backgroundSize: '1.25rem' }"
    >
      <option v-if="placeholder" value="" disabled selected>{{ placeholder }}</option>
      <option v-for="opt in options" :key="opt.value" :value="opt.value">
        {{ opt.label }}
      </option>
    </select>
  </div>
</template>
