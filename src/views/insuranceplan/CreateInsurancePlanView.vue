<script setup lang="ts">
import { reactive, onMounted } from 'vue' // Tambahkan onMounted
import { useRouter } from 'vue-router'
import VInsurancePlanForm from '@/components/insuranceplan/VInsurancePlanForm.vue'
import type { InsurancePlanRequest } from '@/interfaces/insuranceplan.interface'
import { useInsurancePlanStore } from '@/stores/insuranceplan/insuranceplan.store.ts'
import { useAuthStore } from '@/stores/auth/auth.store' // 1. Import Auth Store
import VButton from "@/components/common/VButton.vue";

const router = useRouter()
const insurancePlanStore = useInsurancePlanStore()
const authStore = useAuthStore() // 2. Inisialisasi Auth Store

const insurancePlanModel = reactive<InsurancePlanRequest>({
  providerId: '',
  planName: '',
  coverageDetails: '',
  coverage: 0,
  price: 0,
  applicableService: [],
  expiredByDays: 0,
})

// 3. Isi providerId saat komponen di-mount
onMounted(() => {
  if (authStore.user?.id) {
    insurancePlanModel.providerId = authStore.user.id
  }
})

const addInsurancePlan = async (bodyRequest: InsurancePlanRequest) => {
  const createInsurancePlanResponse = await insurancePlanStore.createInsurancePlan(bodyRequest)
  if (createInsurancePlanResponse) {
    router.push(`/insuranceplans/${createInsurancePlanResponse.id}`)
  }
}
const goBack = () => {
  router.push('/insuranceplans');
}
</script>

<template>
  <main class="w-full min-h-screen bg-white pt-24 py-10 px-4 overflow-y-auto">
    <div
      class="mx-auto w-full max-w-3xl bg-white shadow-lg rounded-2xl p-6 md:p-8 flex flex-col gap-4"
    >
      <VButton @click="goBack" class="w-auto px-4 mb-4 bg-gray-500 hover:bg-gray-600 text-white">
        ← Kembali ke Detail Plan
      </VButton>
      <h1 class="text-blue-600 font-bold text-xl">Tambah Insurance Plan</h1>
      <VInsurancePlanForm :planModel="insurancePlanModel" :action="addInsurancePlan" />
    </div>
  </main>
</template>
