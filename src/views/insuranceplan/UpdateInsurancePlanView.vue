<script setup lang="ts">
import {onMounted, reactive} from 'vue'
import { useRouter, useRoute } from 'vue-router'
import VInsurancePlanForm from '@/components/insuranceplan/VInsurancePlanForm.vue'
import type { InsurancePlanRequest } from '@/interfaces/insuranceplan.interface'
import { useInsurancePlanStore } from '@/stores/insuranceplan/insuranceplan.store.ts'
import VButton from '@/components/common/VButton.vue'

const router = useRouter()
const route = useRoute()
const insurancePlanStore = useInsurancePlanStore();
const planId = route.params.id as string;

const insurancePlanModel = reactive<InsurancePlanRequest>({
  providerId:'',
  planName: '',
  coverageDetails: '',
  coverage: 0,
  price: 0,
  applicableService: [],
  expiredByDays: 0,
})

onMounted(async () => {
  const selectedInsurancePlan = await insurancePlanStore.fetchInsurancePlanById(planId)
  if (selectedInsurancePlan) {
    insurancePlanModel.id = selectedInsurancePlan.id || ''
    insurancePlanModel.providerId = selectedInsurancePlan.providerId || ''
    insurancePlanModel.planName = selectedInsurancePlan.planName || ''
    insurancePlanModel.coverageDetails = selectedInsurancePlan.coverageDetails || ''
    insurancePlanModel.coverage = selectedInsurancePlan.coverage || 0
    insurancePlanModel.price = selectedInsurancePlan.price || 0
    insurancePlanModel.applicableService = selectedInsurancePlan.applicableService || []
    insurancePlanModel.expiredByDays = selectedInsurancePlan.expiredByDays || 0
  } else {
    router.push('/insuranceplans');
  }
})
const updateInsurancePlan = async (bodyRequest: InsurancePlanRequest) => {
  const updateInsurancePlanResponse = await insurancePlanStore.updateInsurancePlan({
    id: planId,
    ...bodyRequest,
  })
  if (updateInsurancePlanResponse) {
    router.push(`/insuranceplans/${planId}`)
  }
}
const goBack = () => {
  router.push(`/insuranceplans/${planId}`);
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
      <h1 class="text-blue-600 font-bold text-xl">Edit Insurance Plan</h1>
      <VInsurancePlanForm :planModel="insurancePlanModel" :action="updateInsurancePlan" />
    </div>
  </main>
</template>

<style scoped>

</style>
