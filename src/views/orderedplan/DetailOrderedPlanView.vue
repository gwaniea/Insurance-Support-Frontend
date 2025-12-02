<script setup lang="ts">
import { ref, onMounted, computed, h, resolveComponent } from 'vue'
import { useRoute, useRouter, RouterLink } from 'vue-router'
import { useOrderedPlanStore } from '@/stores/orderedplan/orderedplan.store'
import VButton from '@/components/common/VButton.vue'
import VDataTable from '@/components/common/VDataTable.vue'
import VClaimDetailModal from '@/components/claim/VClaimDetailModal.vue' // Modal yang baru kita buat
import { format } from 'date-fns'
import { id as localeID } from 'date-fns/locale'
import { toast } from 'vue-sonner'
import type { ColumnDef } from '@tanstack/vue-table'
import type { Claim } from '@/interfaces/claim.interface'

const route = useRoute()
const router = useRouter()
const orderedPlanStore = useOrderedPlanStore()

const orderedPlanId = route.params.id as string

// State untuk modal
const showDetailModal = ref(false)
const selectedClaim = ref<Claim | null>(null)

// Computed Properties
const plan = computed(() => orderedPlanStore.currentOrderedPlan)
const claims = computed(() => orderedPlanStore.currentClaims)
const isLoading = computed(() => orderedPlanStore.loading)


const formatDate = (dateString: string | null | undefined) => {
  if (!dateString) return '-'
  const date = new Date(dateString.split('T')[0])
  return format(date, 'd MMMM yyyy', { locale: localeID })
}

const formatDateTime = (dateTimeString: string | null | undefined) => {
  if (!dateTimeString) return '-'
  const date = new Date(dateTimeString)
  return format(date, "d MMMM yyyy 'pukul' HH.mm", { locale: localeID })
}

const getStatusClass = (status: string | null | undefined) => {
  if (!status) return 'bg-gray-100 text-gray-800'
  switch (status.toLowerCase()) {
    case 'waiting for review':
      return 'bg-blue-100 text-blue-800 border border-blue-200'
    case 'paid':
      return 'bg-green-100 text-green-800 border border-green-200'
    case 'claimed':
      return 'bg-purple-100 text-purple-800 border border-purple-200'
    case 'expired':
      return 'bg-red-100 text-red-800 border border-red-200'
    default:
      return 'bg-gray-100 text-gray-800'
  }
}

const openDetailModal = (claim: Claim) => {
  selectedClaim.value = claim
  showDetailModal.value = true
}

const columns: ColumnDef<Claim>[] = [
  {
    accessorKey: 'id',
    header: 'Claim ID',
    cell: (info) => info.getValue()
  },
  {
    accessorKey: 'planName',
    header: 'Plan Name',
    cell: (info) => info.getValue()
  },
  {
    accessorKey: 'status',
    header: 'Status',
    cell: (info) => {
      const status = info.getValue() as string
      return h('span', { class: 'font-semibold' }, status)
    }
  },
  {
    accessorKey: 'daysSinceClaimed',
    header: 'Days Since Claimed',
    cell: (info) => {
      const value = info.getValue() as number | null
      if (value === null) return '-'
      return value + ' days'
    }
  },
  {
    id: 'detail',
    header: 'Detail',
    cell: (info) => {
      const claim = info.row.original
      const status = claim.status.toLowerCase()

      if (status === 'accepted' || status === 'rejected') {
        return h(
          VButton,
          {
            class: 'w-auto px-4 bg-blue-500 hover:bg-blue-600 text-white',
            onClick: () => openDetailModal(claim)
          },
          { default: () => 'Detail' }
        )
      }
      return h('span', { class: 'text-gray-400' }, '-')
    }
  }
]

onMounted(async () => {
  const success = await orderedPlanStore.fetchOrderedPlanDetails(orderedPlanId)
  if (!success || !orderedPlanStore.currentOrderedPlan) {
    toast.error('Ordered Plan not found.')
    router.push('/policies')
  }
})
</script>

<template>
  <main class="min-h-screen pt-20 pb-12 bg-gradient-to-br from-gray-50 via-blue-50 to-gray-50">
    <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
      <div v-if="isLoading && !plan" class="animate-pulse space-y-8">
        <div class="h-12 bg-gray-200 rounded-lg w-1/3"></div>
        <div class="h-64 bg-gray-200 rounded-2xl"></div>
        <div class="h-48 bg-gray-200 rounded-2xl"></div>
      </div>

      <div v-else-if="plan" class="animate-fade-in space-y-8">
        <div class="flex justify-between items-center">
          <div>
            <h1 class="text-4xl font-extrabold text-gray-900 mb-1">
              Ordered Plan Details
            </h1>
            <p class="text-lg text-gray-600">
              Plan ID: <span class="font-semibold text-blue-600">{{ plan.id }}</span>
            </p>
          </div>
          <RouterLink :to="`/ordered-plans/${plan.id}/claim`">
            <VButton v-if="plan.status.toLowerCase() === 'paid'"
              class="w-auto px-8 py-3 bg-orange-600 hover:bg-orange-700 text-white text-lg rounded-xl shadow-lg"
            >
              Claim
            </VButton>
          </RouterLink>
        </div>

        <div
          class="grid grid-cols-1 lg:grid-cols-3 gap-8 p-8 bg-white rounded-2xl shadow-xl border border-gray-100"
        >
          <div class="lg:col-span-2 space-y-6">
            <h2 class="text-2xl font-bold text-gray-800 pb-4 border-b">
              Basic Information
            </h2>
            <div>
              <dt class="text-sm font-medium text-gray-500 mb-1">Plan ID</dt>
              <dd
                class="text-lg font-semibold text-gray-900 p-3 bg-gray-50 rounded-lg border border-gray-200"
              >
                {{ plan.id }}
              </dd>
            </div>
            <div>
              <dt class="text-sm font-medium text-gray-500 mb-1">Insurance Plan ID</dt>
              <dd
                class="text-lg font-semibold text-gray-900 p-3 bg-gray-50 rounded-lg border border-gray-200"
              >
                {{ plan.insurancePlanId }}
              </dd>
            </div>
            <div>
              <dt class="text-sm font-medium text-gray-500 mb-1">Status</dt>
              <dd :class="getStatusClass(plan.status)" class="text-lg font-bold p-3 rounded-lg">
                {{ plan.status }}
              </dd>
            </div>
          </div>

          <div class="lg:col-span-1 space-y-6">
            <h2 class="text-2xl font-bold text-gray-800 pb-4 border-b">
              Date Information
            </h2>
            <div>
              <dt class="text-sm font-medium text-gray-500 mb-1">Expired Date</dt>
              <dd
                :class="
                  plan.isExpired
                    ? 'bg-red-50 border-red-200 text-red-700'
                    : 'bg-gray-50 border-gray-200 text-gray-900'
                "
                class="text-lg font-semibold p-3 rounded-lg border"
              >
                {{ formatDate(plan.expiredDate) }}
              </dd>
            </div>
            <div>
              <dt class="text-sm font-medium text-gray-500 mb-1">Created Date</dt>
              <dd
                class="text-lg font-semibold text-gray-900 p-3 bg-gray-50 rounded-lg border border-gray-200"
              >
                {{ formatDateTime(plan.createdAt) }}
              </dd>
            </div>
            <div>
              <dt class="text-sm font-medium text-gray-500 mb-1">Last Updated</dt>
              <dd
                class="text-lg font-semibold text-gray-900 p-3 bg-gray-50 rounded-lg border border-gray-200"
              >
                {{ formatDateTime(plan.updatedAt) }}
              </dd>
            </div>
          </div>
        </div>

        <div class="bg-white rounded-2xl shadow-xl border border-gray-100 overflow-hidden">
          <h2 class="text-2xl font-bold text-gray-800 p-8">
            Claims ({{ claims.length }})
          </h2>

          <div class="overflow-x-auto">
            <VDataTable :data="claims" :columns="columns" :page-size="5" :show-pagination="false" />
          </div>
        </div>

        <div class="mt-8">
          <VButton
            @click="router.push(`/policies/${plan.policyId}`)"
            class="w-auto px-6 bg-gray-200 hover:bg-gray-300 text-gray-800"
          >
            ← Back to Policy Detail
          </VButton>
        </div>
      </div>
    </div>

    <VClaimDetailModal
      :open="showDetailModal"
      :claim="selectedClaim"
      @update:open="showDetailModal = false"
    />
  </main>
</template>

<style scoped>
/* Animasi standar */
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
