<script setup lang="ts">
import { computed } from 'vue'
import VModal from '../common/VModal.vue'
import VButton from '../common/VButton.vue'
import type { Claim } from '@/interfaces/claim.interface'
import { format } from 'date-fns'
import { id as localeID } from 'date-fns/locale'

const props = defineProps<{
  open: boolean
  claim: Claim | null
}>()

const emit = defineEmits(['update:open'])

const formatDateTime = (dateTimeString: string | null | undefined) => {
  if (!dateTimeString) return '-'
  const date = new Date(dateTimeString)
  return format(date, "d MMMM yyyy 'pukul' HH.mm", { locale: localeID })
}

const isAccepted = computed(() => props.claim?.status === 'Accepted')
const modalTitle = computed(() =>
  isAccepted.value ? 'Accepted Claim Details' : 'Rejected Claim Details'
)
const iconClass = computed(() =>
  isAccepted.value
    ? 'bg-green-100 text-green-600'
    : 'bg-red-100 text-red-600'
)
const iconSvg = computed(() =>
  isAccepted.value
    ? `<path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M5 13l4 4L19 7" />`
    : `<path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M6 18L18 6M6 6l12 12" />`
)
</script>

<template>
  <VModal :open="open" @update:open="(val) => emit('update:open', val)" size="max-w-md">
    <template #default="{ close }">
      <div class="p-6 flex flex-col gap-5">
        <div class="flex flex-col items-center text-center gap-3">
          <div
            :class="iconClass"
            class="w-14 h-14 rounded-full flex items-center justify-center"
          >
            <svg
              xmlns="http://www.w3.org/2000/svg"
              class="h-8 w-8"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
              v-html="iconSvg"
            ></svg>
          </div>
          <h3 class="text-xl font-bold text-gray-900">
            {{ modalTitle }}
          </h3>
        </div>

        <div v-if="claim" class="space-y-4">
          <div>
            <label class="text-sm font-medium text-gray-500">Claim ID</label>
            <p
              class="w-full p-3 mt-1 text-gray-700 bg-gray-100 border border-gray-200 rounded-lg"
            >
              {{ claim.id }}
            </p>
          </div>

          <div>
            <label class="text-sm font-medium text-gray-500">Proof</label>
            <p
              class="w-full p-3 mt-1 text-gray-700 bg-blue-50 border border-blue-200 rounded-lg whitespace-pre-wrap"
            >
              {{ claim.proof || '-' }}
            </p>
          </div>

          <template v-if="isAccepted">
            <div>
              <label class="text-sm font-medium text-gray-500">Note</label>
              <p
                class="w-full p-3 mt-1 text-gray-700 bg-green-50 border border-green-200 rounded-lg"
              >
                {{ claim.acceptedNote || '-' }}
              </p>
            </div>
            <div>
              <label class="text-sm font-medium text-gray-500">Accepted Timestamp</label>
              <p
                class="w-full p-3 mt-1 text-gray-700 bg-gray-100 border border-gray-200 rounded-lg"
              >
                {{ formatDateTime(claim.acceptedTimestamp) }}
              </p>
            </div>
          </template>

          <template v-else>
            <div>
              <label class="text-sm font-medium text-gray-500">Rejection Reason</label>
              <p
                class="w-full p-3 mt-1 text-gray-700 bg-red-50 border border-red-200 rounded-lg"
              >
                {{ claim.rejectionReason || '-' }}
              </p>
            </div>
            <div>
              <label class="text-sm font-medium text-gray-500">Rejection Description</label>
              <p
                class="w-full p-3 mt-1 text-gray-700 bg-red-50 border border-red-200 rounded-lg"
              >
                {{ claim.rejectionDescription || '-' }}
              </p>
            </div>
            <div>
              <label class="text-sm font-medium text-gray-500">Rejection Timestamp</label>
              <p
                class="w-full p-3 mt-1 text-gray-700 bg-gray-100 border border-gray-200 rounded-lg"
              >
                {{ formatDateTime(claim.rejectionTimestamp) }}
              </p>
            </div>
          </template>
        </div>

        <div class="flex justify-end pt-4 border-t">
          <VButton
            @click="close"
            class="w-auto px-6 bg-gray-600 hover:bg-gray-700 text-white"
          >
            Close
          </VButton>
        </div>
      </div>
    </template>
  </VModal>
</template>
