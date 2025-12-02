<script setup lang="ts">
import { ref, watch } from 'vue'

interface Props {
    modelValue: string[]
    label?: string
    placeholder?: string
    allowDuplicates?: boolean
}

const props = defineProps<Props>()
const emit = defineEmits(['update:modelValue'])

const items = ref<string[]>(props.modelValue ? [...props.modelValue] : [])
const inputValue = ref('')

watch(
    () => props.modelValue,
    (val) => {
    if (val && val !== items.value) {
    items.value = [...val]
    }
    }
)

const addCurrent = () => {
    const raw = inputValue.value.trim()
    if (!raw) return
    if (!props.allowDuplicates && items.value.includes(raw)) {
    inputValue.value = ''
    return
    }
    items.value.push(raw)
    emit('update:modelValue', [...items.value])
    inputValue.value = ''
}

const removeAt = (idx: number) => {
    items.value.splice(idx, 1)
    emit('update:modelValue', [...items.value])
}

const onKey = (e: KeyboardEvent) => {
    if (e.key === 'Enter' || e.key === ',') {
    e.preventDefault()
    addCurrent()
    } else if (e.key === 'Backspace' && !inputValue.value && items.value.length) {
    const last = items.value.pop();
    inputValue.value = last ?? ''
    emit('update:modelValue', [...items.value])
    }
}

</script>

<template>
  <div class="flex flex-col gap-2 w-full">
    <label
      v-if="label"
      class="text-sm font-semibold text-gray-700 tracking-wide"
      :for="label"
    >
      {{ label }}
    </label>
    <div class="flex flex-wrap gap-2 items-center border-2 border-gray-200 rounded-xl p-3 bg-white transition-all duration-200 focus-within:border-blue-500 focus-within:ring-4 focus-within:ring-blue-100 hover:border-gray-300">
      <span
        v-for="(t, i) in items"
        :key="t + i"
        class="flex items-center gap-2 bg-gradient-to-r from-blue-500 to-blue-600 text-white px-3 py-1.5 rounded-lg text-sm font-medium shadow-sm hover:shadow-md transition-all duration-200 group"
      >
        {{ t }}
        <button
          type="button"
          aria-label="remove"
          @click="removeAt(i)"
          class="w-5 h-5 flex items-center justify-center rounded-full bg-white/20 hover:bg-white/30 transition-colors text-white font-bold text-sm group-hover:scale-110"
        >
          ×
        </button>
      </span>
      <input
        :id="label"
        :placeholder="placeholder || 'Type and press Enter'"
        v-model="inputValue"
        @keydown="onKey"
        @blur="addCurrent"
        class="flex-1 min-w-[120px] outline-none py-2 px-2 text-sm bg-transparent placeholder:text-gray-400"
      />
    </div>
  </div>
</template>
