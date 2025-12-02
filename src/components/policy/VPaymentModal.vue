<script setup lang="ts">
import VModal from '../common/VModal.vue'
import VButton from '../common/VButton.vue'

interface Props {
  open: boolean;
  policyId: string;
  totalAmount: number;
  // billId?: string; // Opsional, jika backend mengirimkan billId di masa depan
}

const props = defineProps<Props>();

const emit = defineEmits(['update:open']);

const formatCurrency = (amount: number) => {
  if (amount == null) return '-';
  return new Intl.NumberFormat('id-ID', {
    style: 'currency',
    currency: 'IDR',
    minimumFractionDigits: 0
  }).format(amount);
};
</script>

<template>
  <VModal :open="open" @update:open="(val) => emit('update:open', val)" size="max-w-md">
    <template #default="{ close }">
      <div class="p-6 flex flex-col gap-6">
        <div class="flex justify-between items-center pb-3 border-b">
          <h3 class="text-2xl font-bold text-gray-900">
            Payment Information
          </h3>
          <button @click="close" class="text-gray-400 hover:text-gray-600">
            <svg xmlns="http://www.w3.org/2000/svg" class="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>

        <div class="bg-blue-50 border border-blue-200 rounded-lg p-4 flex items-start gap-3">
          <span class="text-blue-600 text-xl">ℹ️</span>
          <p class="text-sm text-blue-800 leading-relaxed">
            Silakan lanjutkan pembayaran melalui <b>Modul Billing</b>. Gunakan <b>Policy ID</b> di bawah ini sebagai referensi pembayaran tagihan Anda.
          </p>
        </div>

        <div class="space-y-4 p-4 bg-gray-50 rounded-xl border border-gray-200">
          <div class="flex justify-between items-center border-b border-gray-200 pb-2">
            <span class="text-sm font-medium text-gray-500">Policy ID (Reference)</span>
            <span class="text-base font-bold text-gray-900 tracking-wide">{{ policyId }}</span>
          </div>
          
          <div class="flex justify-between items-center pt-1">
            <span class="text-sm font-medium text-gray-500">Total Amount</span>
            <span class="text-xl font-extrabold text-green-600">{{ formatCurrency(totalAmount) }}</span>
          </div>
        </div>

        <p class="text-xs text-gray-500 text-center">
          Status Policy akan otomatis berubah menjadi <b>PAID</b> setelah pembayaran berhasil dikonfirmasi oleh sistem Billing.
        </p>

        <div class="flex justify-end">
          <VButton
            @click="close"
            class="w-full sm:w-auto px-6 bg-blue-600 hover:bg-blue-700 text-white shadow-md"
          >
            Close & Go to Billing
          </VButton>
        </div>
      </div>
    </template>
  </VModal>
</template>