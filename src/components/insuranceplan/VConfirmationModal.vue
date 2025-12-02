<script setup lang="ts">
import VModal from '../common/VModal.vue';
import VButton from '../common/VButton.vue';

interface Props {
  open: boolean;
  title: string;
  message: string;
  confirmLabel?: string;
  cancelLabel?: string;
  isDanger?: boolean;
}

const props = withDefaults(defineProps<Props>(), {
  confirmLabel: 'Delete',
  cancelLabel: 'Cancel',
  isDanger: true,
});

const emit = defineEmits(['update:open', 'confirm']);

const handleConfirm = () => {
  emit('confirm');
  emit('update:open', false);
};
</script>

<template>
  <VModal :open="open" @update:open="(val) => emit('update:open', val)" size="max-w-sm">
    <template #default="{ close }">
      <div class="p-6">
        <h3 class="text-xl font-bold mb-4" :class="isDanger ? 'text-red-700' : 'text-gray-900'">
          {{ title }}
        </h3>
        <p class="text-gray-600 mb-6">{{ message }}</p>

        <div class="flex gap-3 justify-end">
          <VButton
            @click="close"
            class="w-fit px-4 bg-gray-200 hover:bg-gray-300 text-gray-800"
          >
            {{ cancelLabel }}
          </VButton>
          <VButton
            @click="handleConfirm"
            :class="isDanger ? 'w-fit px-4 bg-red-600 hover:bg-red-700 text-white' : 'w-auto px-4 bg-blue-600 hover:bg-blue-700 text-white'"
          >
            {{ confirmLabel }}
          </VButton>
        </div>
      </div>
    </template>
  </VModal>
</template>
