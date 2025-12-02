<script setup lang="ts">
import { ref, onMounted, computed } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { useOrderedPlanStore } from '@/stores/orderedplan/orderedplan.store'
import { useClaimStore } from '@/stores/claim/claim.store'
import VInput from '@/components/common/VInput.vue'
import VTextArea from '@/components/common/VTextArea.vue'
import VButton from '@/components/common/VButton.vue'
import { toast } from 'vue-sonner'

const route = useRoute()
const router = useRouter()
const orderedPlanStore = useOrderedPlanStore()
const claimStore = useClaimStore()

const orderedPlanId = route.params.id as string

const proof = ref('')

const plan = computed(() => orderedPlanStore.currentOrderedPlan)
const isLoading = computed(() => orderedPlanStore.loading || claimStore.loading)

const handleSubmit = async () => {
  if (!proof.value) {
    toast.error('Proof tidak boleh kosong.')
    return
  }

  const success = await claimStore.createClaim({
    orderedPlanId: orderedPlanId,
    proof: proof.value
  })

  if (success) {
    toast.success('Claim berhasil diajukan.')
    router.push(`/ordered-plans/${orderedPlanId}`)
  }
}

const goBack = () => {
  router.push(`/ordered-plans/${orderedPlanId}`)
}

onMounted(async () => {
  await orderedPlanStore.fetchOrderedPlanDetails(orderedPlanId)
  if (!orderedPlanStore.currentOrderedPlan) {
    toast.error('Ordered Plan not found.')
    router.push('/policies')
  }
})
</script>

<template>
  <main class="min-h-screen pt-20 pb-12 bg-gradient-to-br from-gray-50 via-blue-50 to-gray-50">
    <div class="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8">
      <div v-if="isLoading && !plan" class="animate-pulse space-y-6">
        <div class="h-8 bg-gray-200 rounded-lg w-1/2"></div>
        <div class="h-48 bg-gray-200 rounded-lg"></div>
      </div>

      <div v-else-if="plan" class="bg-white rounded-2xl shadow-xl p-6 md:p-8 border border-gray-100">
        <div class="mb-6 pb-4 border-b">
          <h1 class="text-3xl font-extrabold text-gray-900 mb-1">
            Claim Ordered Plan
          </h1>
          <p class="text-lg text-gray-600">
            Submit a claim for your ordered insurance plan
          </p>
        </div>

        <div
          class="mb-6 p-4 bg-blue-50 border border-blue-200 rounded-lg flex flex-col md:flex-row justify-between gap-4"
        >
          <div>
            <span class="text-sm font-medium text-gray-500">Plan ID</span>
            <p class="font-semibold text-blue-800">{{ plan.id }}</p>
          </div>
          <div>
            <span class="text-sm font-medium text-gray-500">Insurance Plan ID</span>
            <p class="font-semibold text-blue-800">{{ plan.insurancePlanId }}</p>
          </div>
          <div>
            <span class="text-sm font-medium text-gray-500">Status</span>
            <p class="font-semibold text-blue-800">{{ plan.status }}</p>
          </div>
        </div>

        <form @submit.prevent="handleSubmit" class="flex flex-col gap-6">
          <VInput
            id="orderedPlanId"
            label="Ordered Plan ID"
            :model-value="plan.id"
            readonly
            required
            help-text="This field is automatically filled and cannot be changed."
          />

          <VTextArea
            id="proof"
            label="Proof"
            v-model="proof"
            placeholder="Enter your proof of claim (e.g., receipts, documents, incident description...)"
            required
            help-text="Provide detailed evidence to support your claim."
          />

          <div class="flex justify-end gap-4 pt-6 border-t mt-4">
            <VButton
              type="button"
              @click="goBack"
              class="w-auto px-6 bg-gray-200 hover:bg-gray-300 text-gray-800"
              :disabled="isLoading"
            >
              Cancel
            </VButton>
            <VButton
              type="submit"
              class="w-auto px-6 bg-orange-600 hover:bg-orange-700 text-white"
              :disabled="isLoading"
            >
              {{ isLoading ? 'Submitting...' : 'Submit Claim' }}
            </VButton>
          </div>
        </form>
      </div>
    </div>
  </main>
</template>

<style scoped>
/* Menambahkan help-text di VInput dan VTextArea */
:deep(label + p),
:deep(textarea + p) {
  font-size: 0.875rem; /* text-sm */
  color: #6b7280; /* text-gray-500 */
  margin-top: 0.5rem; /* mt-2 */
}
</style>
