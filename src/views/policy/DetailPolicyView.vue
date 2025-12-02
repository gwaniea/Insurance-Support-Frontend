<script setup lang="ts">
import { ref, onMounted, computed } from 'vue'
import { useRoute, useRouter, RouterLink } from 'vue-router'
import { usePolicyStore } from '@/stores/policy/policy.store'
import VButton from '@/components/common/VButton.vue'
import { format } from 'date-fns'
import { id as localeID } from 'date-fns/locale'
import { toast } from 'vue-sonner'

import VPaymentModal from '@/components/policy/VPaymentModal.vue'

const route = useRoute()
const router = useRouter()
const policyStore = usePolicyStore()

const policyId = route.params.id as string

const showPaymentModal = ref(false)

const SERVICE_VALUE_TO_DISPLAY_MAPPING: Record<string, string> = {
  'Flight': 'Flight',
  'Rentals': 'Rentals',
  'Accommodation': 'Accommodation',
  'Package': 'Tour Package',
};

const policy = computed(() => policyStore.currentPolicy)
const orderedPlans = computed(() => policyStore.currentOrderedPlans)
const isLoading = computed(() => policyStore.loading)


const formatCurrency = (value: number | null | undefined) => {
  if (value == null) return '-';
  return new Intl.NumberFormat('id-ID', {
    style: 'currency',
    currency: 'IDR',
    minimumFractionDigits: 0
  }).format(value);
};

const formatDate = (dateString: string | null | undefined) => {
  if (!dateString) return '-';
  const date = new Date(dateString.split('T')[0]);
  return format(date, 'd MMMM yyyy', { locale: localeID });
};

const formatDateTime = (dateTimeString: string | null | undefined) => {
  if (!dateTimeString) return '-';
  const date = new Date(dateTimeString);
  return format(date, "d MMMM yyyy 'pukul' HH.mm", { locale: localeID });
};

const getServiceDisplay = (serviceValue: string | null | undefined) => {
  if (!serviceValue) return '-';
  return SERVICE_VALUE_TO_DISPLAY_MAPPING[serviceValue] ?? serviceValue;
};

const getStatusClass = (status: string | null | undefined) => {
  if (!status) return 'bg-gray-100 text-gray-800';
  switch (status.toLowerCase()) {
    case 'created':
      return 'bg-yellow-100 text-yellow-800 border border-yellow-200';
    case 'paid':
      return 'bg-green-100 text-green-800 border border-green-200';
    case 'expired':
      return 'bg-red-100 text-red-800 border border-red-200';
    default:
      return 'bg-gray-100 text-gray-800';
  }
};

const handlePay = () => {
  showPaymentModal.value = true
};

// Tidak ada handleConfirmPayment karena pembayaran dilakukan di Billing Module

const goBack = () => {
  router.push('/policies'); 
}

onMounted(async () => {
  await policyStore.fetchPolicyDetails(policyId)
  if (!policyStore.currentPolicy) {
    toast.error('Policy not found.');
    router.push('/policies');
  }
})
</script>

<template>
  <main class="min-h-screen pt-20 pb-12 bg-gradient-to-br from-gray-50 via-blue-50 to-gray-50">
    <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">

      <div v-if="isLoading && !policy" class="animate-pulse space-y-8">
        <div class="h-8 bg-gray-200 rounded-lg w-1/3"></div>
        <div class="grid grid-cols-1 lg:grid-cols-3 gap-8">
          <div class="lg:col-span-2 space-y-4 p-8 bg-white rounded-2xl shadow-xl">
            <div v-for="i in 7" :key="i" class="h-10 bg-gray-200 rounded-lg"></div>
          </div>
          <div class="lg:col-span-1 space-y-6 p-8 bg-white rounded-2xl shadow-xl">
            <div v-for="i in 4" :key="i" class="h-12 bg-gray-200 rounded-lg"></div>
          </div>
        </div>
        <div class="h-48 bg-white rounded-2xl shadow-xl p-6"></div>
      </div>

      <div v-else-if="policy" class="animate-fade-in">

        <div class="flex justify-between items-center mb-8">
          <div>
            <h1 class="text-4xl font-extrabold text-gray-900 mb-1">
              Policy Details
            </h1>
            <p class="text-lg text-gray-600">
              Policy ID: <span class="font-semibold text-blue-600">{{ policy.id }}</span>
            </p>
          </div>
          <VButton
            v-if="policy.status === 'Created'"
            @click="handlePay"
            :disabled="isLoading"
            class="w-auto px-8 py-3 bg-green-600 hover:bg-green-700 text-white text-lg rounded-xl shadow-lg transition-transform hover:-translate-y-0.5"
          >
            Pay Policy
          </VButton>
          <VButton
            v-else-if="policy.status === 'Paid'"
            :disabled="true"
            class="w-auto px-8 py-3 bg-gray-400 text-white text-lg rounded-xl shadow-lg cursor-not-allowed"
          >
            Already Paid
          </VButton>
        </div>

        <div class="grid grid-cols-1 lg:grid-cols-3 gap-8 mb-8">

          <div class="lg:col-span-2 bg-white rounded-2xl shadow-xl border border-gray-100 p-8">
            <h2 class="text-2xl font-bold text-gray-800 mb-6 pb-4 border-b">
              Basic Information
            </h2>
            <div class="grid grid-cols-1 md:grid-cols-2 gap-x-8 gap-y-6">
              <div>
                <dt class="text-sm font-medium text-gray-500 mb-1">Policy ID</dt>
                <dd class="text-lg font-semibold text-gray-900 p-3 bg-gray-50 rounded-lg border border-gray-200">{{ policy.id }}</dd>
              </div>
              <div>
                <dt class="text-sm font-medium text-gray-500 mb-1">Booking ID</dt>
                <dd class="text-lg font-semibold text-gray-900 p-3 bg-gray-50 rounded-lg border border-gray-200">{{ policy.bookingId }}</dd>
              </div>
              <div>
                <dt class="text-sm font-medium text-gray-500 mb-1">User ID</dt>
                <dd class="text-lg font-semibold text-gray-900 p-3 bg-gray-50 rounded-lg border border-gray-200">{{ policy.userId }}</dd>
              </div>
              <div>
                <dt class="text-sm font-medium text-gray-500 mb-1">Service</dt>
                <dd class="text-lg font-semibold text-blue-700 p-3 bg-blue-50 rounded-lg border border-blue-200">{{ getServiceDisplay(policy.service) }}</dd>
              </div>
              <div>
                <dt class="text-sm font-medium text-gray-500 mb-1">Start Date</dt>
                <dd class="text-lg font-semibold text-gray-900 p-3 bg-gray-50 rounded-lg border border-gray-200">{{ formatDate(policy.startDate) }}</dd>
              </div>
              <div>
                <dt class="text-sm font-medium text-gray-500 mb-1">Created Date</dt>
                <dd class="text-lg font-semibold text-gray-900 p-3 bg-gray-50 rounded-lg border border-gray-200">{{ formatDateTime(policy.createdAt) }}</dd>
              </div>
              <div class="md:col-span-2">
                <dt class="text-sm font-medium text-gray-500 mb-1">Last Updated</dt>
                <dd class="text-lg font-semibold text-gray-900 p-3 bg-gray-50 rounded-lg border border-gray-200">{{ formatDateTime(policy.updatedAt) }}</dd>
              </div>
            </div>
          </div>

          <div class="lg:col-span-1 bg-white rounded-2xl shadow-xl border border-gray-100 p-8">
            <h2 class="text-2xl font-bold text-gray-800 mb-6 pb-4 border-b">
              Status & Financial Information
            </h2>
            <div class="space-y-6">
              <div>
                <dt class="text-sm font-medium text-gray-500 mb-1">Status</dt>
                <dd :class="getStatusClass(policy.status)" class="text-lg font-bold p-3 rounded-lg text-center">
                  {{ policy.status }}
                </dd>
              </div>
              <div>
                <dt class="text-sm font-medium text-gray-500 mb-1">Total Price</dt>
                <dd class="text-2xl font-extrabold text-green-700 p-4 bg-green-50 border border-green-200 rounded-lg">
                  {{ formatCurrency(policy.totalPrice) }}
                </dd>
              </div>
              <div>
                <dt class="text-sm font-medium text-gray-500 mb-1">Total Coverage</dt>
                <dd class="text-2xl font-extrabold text-blue-700 p-4 bg-blue-50 border border-blue-200 rounded-lg">
                  {{ formatCurrency(policy.totalCoverage) }}
                </dd>
              </div>
              <div>
                <dt class="text-sm font-medium text-gray-500 mb-1">Plan Amount</dt>
                <dd class="text-lg font-semibold text-gray-900 p-3 bg-gray-50 rounded-lg border border-gray-200">
                  {{ policy.plansAmount }} plan(s)
                  </dd>
              </div>
            </div>
          </div>
        </div>

        <div class="bg-white rounded-2xl shadow-xl border border-gray-100 overflow-hidden">
          <h2 class="text-2xl font-bold text-gray-800 p-8">
            Ordered Plans ({{ orderedPlans.length }})
          </h2>

          <div class="overflow-x-auto">
            <table class="w-full">
              <thead class="bg-gray-50 border-b border-t border-gray-200">
              <tr>
                <th class="px-6 py-4 text-left text-xs font-bold text-gray-500 uppercase tracking-wider">Plan ID</th>
                <th class="px-6 py-4 text-left text-xs font-bold text-gray-500 uppercase tracking-wider">Insurance Plan ID</th>
                <th class="px-6 py-4 text-left text-xs font-bold text-gray-500 uppercase tracking-wider">Status</th>
                <th class="px-6 py-4 text-left text-xs font-bold text-gray-500 uppercase tracking-wider">Expired Date</th>
                <th class="px-6 py-4 text-left text-xs font-bold text-gray-500 uppercase tracking-wider">Claims Count</th>
                <th class="px-6 py-4 text-left text-xs font-bold text-gray-500 uppercase tracking-wider">Actions</th>
              </tr>
              </thead>
              <tbody class>
              <tr v-if="orderedPlans.length === 0">
                <td colspan="6" class="text-center py-12 text-gray-500">
                  No ordered plans found for this policy.
                </td>
              </tr>
              <tr
                v-for="plan in orderedPlans"
                :key="plan.id"
                class="border-b border-gray-100 hover:bg-blue-50/50"
              >
                <td class="px-6 py-4 text-sm font-medium text-gray-800">{{ plan.id }}</td>
                <td class="px-6 py-4 text-sm text-gray-600">{{ plan.insurancePlanId }}</td>
                <td class="px-6 py-4 text-sm font-semibold text-gray-700">{{ plan.status }}</td>
                <td class="px-6 py-4 text-sm text-gray-600">{{ formatDate(plan.expiredDate) }}</td>
                <td class="px-6 py-4 text-sm text-gray-600">{{ plan.claimsId.length }}</td>
                <td class="px-6 py-4 text-sm">
                  <RouterLink
                    :to="`/ordered-plans/${plan.id}`"
                    class="font-semibold text-blue-600 hover:text-blue-800 hover:underline"
                  >
                    View Detail
                  </RouterLink>
                </td>
              </tr>
              </tbody>
            </table>
          </div>
        </div>

        <div class="mt-8">
          <VButton @click="goBack" class="w-auto px-6 bg-gray-200 hover:bg-gray-300 text-gray-800">
            ← Back to All Policies
          </VButton>
        </div>

      </div>
    </div>
    <VPaymentModal
      v-if="policy"
      :open="showPaymentModal"
      @update:open="showPaymentModal = $event"
      :policy-id="policy.id"
      :total-amount="policy.totalPrice"
    />
  </main>
</template>

<style scoped>
/* Animasi yang sama dari InsurancePlanView */
@keyframes fadeIn {
  from {
    opacity: 0;
    transform: translateY(10px);
  }
  to {
    opacity: 1;
    transform: translateY(0);
  }
}

.animate-fade-in {
  animation: fadeIn 0.5s ease-out;
}
</style>