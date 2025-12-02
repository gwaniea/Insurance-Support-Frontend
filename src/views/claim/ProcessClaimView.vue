<script setup lang="ts">
import { onMounted, ref, computed } from 'vue';
import { useRoute, useRouter } from 'vue-router';
import { useClaimStore } from '@/stores/claim/claim.store';
import VProcessClaimForm from '@/components/claim/VProcessClaimForm.vue';
import VConfirmationModal from '@/components/insuranceplan/VConfirmationModal.vue';
import type { ClaimAcceptRequest, ClaimRejectRequest } from '@/interfaces/claim.interface';

const route = useRoute();
const router = useRouter();
const claimStore = useClaimStore();
const claimId = route.params.id as string;

const showConfirmationModal = ref(false);
const modalPayload = ref<any>(null);

onMounted(async () => {
  await claimStore.fetchClaimById(claimId);
  if (!claimStore.currentClaim) {
    router.push('/claims');
  }
});

const modalTitle = computed(() => {
  if (!modalPayload.value) return '';
  return modalPayload.value.decision === 'Accept' ? 'Accept Claim' : 'Reject Claim';
});

const modalMessage = computed(() => {
  if (!modalPayload.value) return '';
  return `Are you sure you want to ${modalPayload.value.decision.toLowerCase()} this claim (${claimId})? This action cannot be undone.`;
});

const handleFormSubmit = (payload: any) => {
  modalPayload.value = payload;
  showConfirmationModal.value = true;
};

const handleConfirmProcess = async () => {
  if (!modalPayload.value) return;

  let success = false;

  if (modalPayload.value.decision === 'Accept') {
    const payload: ClaimAcceptRequest = {
      id: modalPayload.value.id,
      acceptedNote: modalPayload.value.acceptedNote
    };
    success = await claimStore.acceptClaim(payload);

  } else if (modalPayload.value.decision === 'Reject') {
    const payload: ClaimRejectRequest = {
      id: modalPayload.value.id,
      rejectionReason: modalPayload.value.rejectionReason,
      rejectionDescription: modalPayload.value.rejectionDescription
    };
    success = await claimStore.rejectClaim(payload);
  }

  showConfirmationModal.value = false;
  modalPayload.value = null;

  if (success) {
    router.push('/claims');
  }
};
</script>

<template>
  <main class="min-h-screen pt-20 pb-12 bg-gradient-to-br from-gray-50 via-blue-50 to-gray-50">
    <div class="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8">

      <div v-if="claimStore.loading" class="animate-pulse space-y-6">
        <div class="h-8 bg-gray-200 rounded-lg w-1/2"></div>
        <div class="h-6 bg-gray-200 rounded-lg w-1/3"></div>
        <div class="space-y-4 pt-6">
          <div class="h-16 bg-gray-200 rounded-lg"></div>
          <div class="h-24 bg-gray-200 rounded-lg"></div>
          <div class="h-16 bg-gray-200 rounded-lg"></div>
        </div>
      </div>

      <div v-else-if="claimStore.currentClaim" class="bg-white rounded-2xl shadow-xl p-6 md:p-8 border border-gray-100">
        <div class="mb-6 pb-4 border-b">
          <h1 class="text-3xl font-extrabold text-gray-900 mb-1">
            Process Claim
          </h1>
          <p class="text-lg text-gray-600">
            Review and make a decision on the submitted claim
          </p>
        </div>

        <VProcessClaimForm
          :claim="claimStore.currentClaim"
          :action="handleFormSubmit"
        />
      </div>
    </div>

    <VConfirmationModal
      :open="showConfirmationModal"
      @update:open="showConfirmationModal = false"
      @confirm="handleConfirmProcess"
      :title="modalTitle"
      :message="modalMessage"
      confirm-label="Yes, Process Claim"
      cancel-label="Cancel"
      :is-danger="modalPayload?.decision === 'Reject'"
    />
  </main>
</template>
