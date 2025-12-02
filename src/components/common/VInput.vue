<script setup lang="ts">
const props = withDefaults(defineProps<{
  id: string;
  label?: string | null;
  type?: string;
  name?: string;
  modelValue: string | number | undefined;
  disabled?: boolean;
  readonly?: boolean;
  required?: boolean;
}>(), {
  type: 'text',
  modelValue: '',
  disabled: false,
  readonly: false,
  required: false,
});
const emit = defineEmits(['update:modelValue'])
const handleInput = (e: Event) => {
  if (props.disabled || props.readonly) return;
  const target = e.target as HTMLInputElement;
  if (!target) return;
  if (props.type === 'number') {
    const raw = target.value;
    const parsed = raw === '' ? '' : Number(raw);
    emit('update:modelValue', parsed as any);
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
      <span v-if="required" class="text-red-500">*</span> </label>
    <input
      :id="id"
      :type="type"
      :name="name"
      :value="modelValue"
      :disabled="disabled"
      :readonly="readonly"
      @input="handleInput"
      class="px-4 py-3 text-sm border-2 border-gray-200 rounded-xl bg-white transition-all duration-200 focus:outline-none focus:border-blue-500 focus:ring-4 focus:ring-blue-100 disabled:bg-gray-100 disabled:cursor-not-allowed readonly:bg-gray-200 readonly:cursor-default hover:border-gray-300" />

  </div>
</template>
