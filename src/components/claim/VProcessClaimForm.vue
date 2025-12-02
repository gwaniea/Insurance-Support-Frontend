<script setup lang="ts">
import { ref, watch, type PropType } from 'vue';
import type { Claim } from '@/interfaces/claim.interface.ts';
import VInput from '../common/VInput.vue';
import VTextArea from '../common/VTextArea.vue';
import VSelect from '../common/VSelect.vue';
import VButton from '../common/VButton.vue';
import { useRouter } from 'vue-router';

type DecisionType = 'Accept' | 'Reject' | '';

const decision = ref<DecisionType>('');
const acceptedNote = ref('');
const rejectionReason = ref('');
const rejectionDescription = ref('');

const rejectionReasons = [
  "Missing or incomplete required documents",
  "Claim submitted after policy expiration",
  "Claimed service/event is not covered by the plan",
  "Proof provided is invalid or insufficient",
  "Suspected fraudulent activity",
  "Other (Please specify in description)"
];

const props = defineProps({
  claim: {
    type: Object as PropType<Claim>,
    required: true
  },
  action: {
    type: Function as PropType<(payload: any) => Promise<void>>,
    required: true
  }
});

const router = useRouter();

const goBack = () => {
  router.push('/claims');
};

const handleSubmit = () => {
  if (decision.value === 'Accept') {
    props.action({
      decision: 'Accept',
      id: props.claim.id,
      acceptedNote: acceptedNote.value
    });
  } else if (decision.value === 'Reject') {
    props.action({
      decision: 'Reject',
      id: props.claim.id,
      rejectionReason: rejectionReason.value,
      rejectionDescription: rejectionDescription.value
    });
  }
};

watch(decision, (newDecision) => {
  if (newDecision === 'Accept') {
    rejectionReason.value = '';
    rejectionDescription.value = '';
  } else if (newDecision === 'Reject') {
    acceptedNote.value = '';
  }
});
</script>

<template>
  <form @submit.prevent="handleSubmit" class="flex flex-col gap-6">
    <VInput
      id="claimId"
      label="Claim ID"
      :model-value="claim.id"
      readonly
    />

    <div class="flex flex-col gap-2 w-full">
      <label class="text-sm font-semibold text-gray-700 tracking-wide">
        Claim Proof
      </label>
      <div class="p-4 bg-blue-50 border border-blue-200 rounded-lg text-gray-700 italic">
        {{ claim.proof }}
      </div>
      <p class="text-xs text-gray-500">This is the proof submitted by the claimant for review.</p>
    </div>

    <VSelect
      id="decision"
      label="Decision"
      v-model="decision"
      required
    >
      <option value="" disabled>Select a decision...</option>
      <option value="Accept">Accept Claim</option>
      <option value="Reject">Reject Claim</option>
    </VSelect>

    <div v-if="decision === 'Accept'" class="animate-fade-in">
      <VTextArea
        id="acceptanceNote"
        label="Acceptance Note"
        v-model="acceptedNote"
        placeholder="Add notes about the claim acceptance..."
        required
      />
    </div>

    <div v-if="decision === 'Reject'" class="flex flex-col gap-6 animate-fade-in">
      <VSelect
        id="rejectionReason"
        label="Rejection Reason"
        v-model="rejectionReason"
        required
      >
        <option value="" disabled>Select a reason...</option>
        <option v-for="reason in rejectionReasons" :key="reason" :value="reason">
          {{ reason }}
        </option>
      </VSelect>

      <VTextArea
        id="rejectionDescription"
        label="Rejection Description"
        v-model="rejectionDescription"
        placeholder="Provide detailed explanation for the rejection..."
        required
      />
    </div>

    <div class="flex justify-end gap-4 pt-4 border-t mt-4">
      <VButton
        type="button"
        @click="goBack"
        class="w-auto px-6 bg-gray-200 hover:bg-gray-300 text-gray-800"
      >
        Cancel
      </VButton>
      <VButton
        type="submit"
        :disabled="!decision"
        class="w-auto px-6 bg-blue-600 hover:bg-blue-700 text-white disabled:bg-gray-300"
      >
        Process Claim
      </VButton>
    </div>
  </form>
</template>

<style scoped>
@keyframes fadeIn {
  from {
    opacity: 0;
    transform: translateY(-5px);
  }
  to {
    opacity: 1;
    transform: translateY(0);
  }
}
.animate-fade-in {
  animation: fadeIn 0.3s ease-out;
}
</style>
