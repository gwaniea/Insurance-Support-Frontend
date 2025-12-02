<script setup lang="ts">
import {ref, onMounted, computed} from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { format } from 'date-fns'
import VButton from '@/components/common/VButton.vue'
import type { InsurancePlan } from '@/interfaces/insuranceplan.interface'
import { useInsurancePlanStore } from '@/stores/insuranceplan/insuranceplan.store'
import VConfirmationModal from '@/components/insuranceplan/VConfirmationModal.vue'
import { toast } from 'vue-sonner'
import { useAuthStore } from '@/stores/auth/auth.store'

const showDeleteModal = ref(false)
const router = useRouter()
const route = useRoute()
const authStore = useAuthStore()
const insurancePlanStore = useInsurancePlanStore()
const { id } = route.params as { id: string }
const insurancePlan = ref<InsurancePlan | undefined>(undefined)
const isCustomer = authStore.user?.role === 'Customer';

const fetchInsurancePlanById = async () => {
  const getInsurancePlanResponse = await insurancePlanStore.fetchInsurancePlanById(id as string)
  insurancePlan.value = getInsurancePlanResponse ?? undefined
}

const SERVICE_VALUE_TO_DISPLAY_MAPPING: Record<string, string> = {
  'Flight': 'Flight',
  'Rentals': 'Rentals',
  'Accommodation': 'Accommodation',
  'Package': 'Tour Package',
};

const openDeleteModal = () => {
  showDeleteModal.value = true
}

const goToEdit = () => {
  router.push(`/insuranceplans/${id}/edit`)
}

const goBack = () => {
  router.push('/insuranceplans');
}

const handleConfirmDelete = async () => {
  const isDeleted = await insurancePlanStore.deleteInsurancePlan(id as string)

  if (isDeleted) {
    router.replace('/insuranceplans')
  }
}
const displayedServices = computed(() => {
  const services = insurancePlan.value?.applicableService ?? [];
  return services.map(serviceValue => SERVICE_VALUE_TO_DISPLAY_MAPPING[serviceValue] ?? serviceValue);
});

onMounted(async () => {
  await fetchInsurancePlanById()
  if (!insurancePlan.value) {
    router.replace('/insuranceplans')
  }
})
</script>


<template>
  <main class="w-full min-h-screen bg-white pt-24 py-10 px-4 overflow-y-auto">
    <div class="mx-auto w-full max-w-5xl flex flex-col gap-6 bg-white drop-shadow-xl p-6 md:p-8 rounded-2xl">
      <VButton @click="goBack" class="w-auto px-4 mb-4 bg-gray-500 hover:bg-gray-600 text-white">
        ← Kembali ke Daftar Plan
      </VButton>
      <div class="w-full flex items-start justify-between">
        <div>
          <h1 class="text-blue-600 font-bold text-2xl">Detail Insurance Plan</h1>
          <p class="text-sm text-gray-500">Rincian dan informasi finansial dari plan</p>
        </div>
        <div class="flex items-center gap-3">
          <VButton v-if="!isCustomer" @click="goToEdit" class="bg-blue-600 hover:bg-blue-700 text-white">Update Plan</VButton>
          <VButton v-if="!isCustomer" @click="openDeleteModal" class="bg-red-600 hover:bg-red-700 text-white">Delete Plan</VButton>
        </div>
      </div>

      <div class="grid grid-cols-1 md:grid-cols-2 gap-6">
        <section class="bg-white p-6 rounded-lg shadow">
          <h2 class="text-lg font-semibold mb-4">Basic Information</h2>
          <dl class="grid grid-cols-1 gap-3">
            <div>
              <span class="text-sm text-gray-500">ID</span>
              <p class="text-lg font-bold">{{ insurancePlan?.id ?? '-' }}</p>
            </div>
            <div>
              <span class="text-sm text-gray-500">Plan Name</span>
              <p class="text-lg font-bold">{{ insurancePlan?.planName ?? '-' }}</p>
            </div>
            <div>
              <span class="text-sm text-gray-500">Provider ID</span>
              <p class="text-lg font-bold">{{ insurancePlan?.providerId ?? '-' }}</p>
            </div>
            <div>
              <span class="text-sm text-gray-500">Plan Duration (days)</span>
              <p class="text-lg font-bold">{{ insurancePlan?.expiredByDays ?? '-' }}</p>
            </div>
          </dl>
        </section>

        <section class="bg-white p-6 rounded-lg shadow">
          <h2 class="text-lg font-semibold mb-4">Financial Information</h2>
          <dl class="grid grid-cols-1 gap-3">
            <div>
              <span class="text-sm text-gray-500">Price</span>
              <p class="text-lg font-bold">
                {{ insurancePlan ? new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR' }).format(insurancePlan.price) : '-' }}
              </p>
            </div>
            <div>
              <span class="text-sm text-gray-500">Coverage Amount</span>
              <p class="text-lg font-bold">
                {{ insurancePlan ? new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR' }).format(insurancePlan.coverage) : '-' }}
              </p>
            </div>
            <div>
              <span class="text-sm text-gray-500">Created Date</span>
              <p class="text-lg font-bold">{{ insurancePlan ? format(new Date(insurancePlan.createdAt), 'EEEE, dd MMMM yyyy') : '-' }}</p>
            </div>
            <div>
              <span class="text-sm text-gray-500">Last Updated</span>
              <p class="text-lg font-bold">{{ insurancePlan ? format(new Date(insurancePlan.updatedAt), 'EEEE, dd MMMM yyyy') : '-' }}</p>
            </div>
          </dl>
        </section>
      </div>

      <section class="mt-6 bg-white p-6 rounded-lg shadow">
        <h3 class="text-lg font-semibold mb-3">Coverage Details</h3>
        <p class="text-gray-700">{{ insurancePlan?.coverageDetails ?? '-' }}</p>
      </section>

      <section class="mt-4 bg-white p-6 rounded-lg shadow">
        <h3 class="text-lg font-semibold mb-3">Applicable Services</h3>
        <ul class="list-disc pl-5 space-y-2">
          <li v-for="(s, idx) in displayedServices" :key="idx">{{ s }}</li>
          <li v-if="displayedServices.length === 0">No applicable services</li>
        </ul>
      </section>
    </div>
  </main>

  <VConfirmationModal
    v-if="!isCustomer"
    :open="showDeleteModal"
    @update:open="(val) => showDeleteModal = val"
    @confirm="handleConfirmDelete"
    title="Hapus Plan Asuransi"
    :message="`Anda akan menghapus plan '${insurancePlan?.planName ?? 'ini'}' (ID: ${insurancePlan?.id ?? '?'}). Aksi ini tidak dapat dibatalkan. Apakah Anda yakin ingin melanjutkan?`"
    confirm-label="Ya, Hapus Permanen"
  />
</template>
