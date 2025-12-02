<script setup lang="ts">
import { computed } from 'vue';

interface Props {
  open: boolean;
  size?: string;
}

const props = withDefaults(defineProps<Props>(), {
  open: false,
  size: 'max-w-md',
});

const emit = defineEmits(['update:open', 'close']);

const isOpen = computed({
  get: () => props.open,
  set: (val) => {
    emit('update:open', val);
  },
});

const closeModal = () => {
  isOpen.value = false;
  emit('close');
};
</script>

<template>
  <Transition name="modal-fade">
    <div v-if="isOpen" @click.self="closeModal" class="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black bg-opacity-50 backdrop-blur-sm">
      <div
        :class="size"
        class="w-full bg-white rounded-xl shadow-2xl overflow-hidden transform transition-all"
        @click.stop
      >
        <slot :close="closeModal" />
      </div>
    </div>
  </Transition>
</template>

<style scoped>
/* Transisi Sederhana */
.modal-fade-enter-active,
.modal-fade-leave-active {
  transition: opacity 0.3s ease;
}

.modal-fade-enter-from,
.modal-fade-leave-to {
  opacity: 0;
}

/* Transisi untuk konten di dalamnya (optional) */
.modal-fade-enter-from .shadow-2xl,
.modal-fade-leave-to .shadow-2xl {
  transform: translateY(-20px);
}
.modal-fade-enter-active .shadow-2xl {
  transition: all 0.3s ease-in-out;
}
</style>
