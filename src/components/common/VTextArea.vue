<script setup lang="ts">

const props = withDefaults(defineProps<{
  id: string;
  label?: string | null;
  name?: string;
  modelValue: string;
  disabled?: boolean;
  readonly?: boolean;
  required?: boolean;
}>(), {
  modelValue: '',
  disabled: false,
  readonly: false,
  required: false,
});

const emit = defineEmits(['update:modelValue'])
const handleInput = (e: Event) => {
  if (props.disabled || props.readonly) return;
  const target = e.target as HTMLTextAreaElement;
  if (target) {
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
      <span v-if="required" class="text-red-500">*</span> </label>
    <textarea
      :id="id"
      :name="name"
      :value="modelValue"
      :disabled="disabled"
      :readonly="readonly"
      @input="handleInput"
      class="px-4 py-3 text-sm border-2 border-gray-200 rounded-xl bg-white transition-all duration-200 focus:outline-none focus:border-blue-500 focus:ring-4 focus:ring-blue-100 disabled:bg-gray-100 disabled:cursor-not-allowed readonly:bg-gray-50 readonly:cursor-default hover:border-gray-300 resize-y min-h-[100px]"
    />
  </div>
</template>
