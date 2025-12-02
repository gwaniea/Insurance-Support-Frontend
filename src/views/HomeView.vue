<script setup lang="ts">
import { useStatisticsStore } from '@/stores/statistics/statistics.store'
import { ref, onMounted, computed } from 'vue'

const statisticsStore = useStatisticsStore()

const statsData = computed(() => statisticsStore.dashboardStats)

onMounted(async () => {
  await statisticsStore.fetchGlobalStats()
})

const stats = computed(() => [
  {
    title: 'Insurance Plans',
    // Ambil dari statsData
    value: statsData.value?.totalInsurancePlans.toString() || '0',
    description: 'Active insurance plans available',
    icon: '📋',
    bgColor: 'bg-blue-50',
    iconBg: 'bg-blue-100',
    textColor: 'text-blue-600'
  },
  {
    title: 'Insurance Policies',
    value: statsData.value?.totalPolicies.toString() || '0',
    description: 'Total policies issued to travelers',
    icon: '🛡️',
    iconBg: 'bg-purple-100',
    textColor: 'text-purple-600',
    bgColor: 'bg-purple-50'
  },
  {
    title: 'Claims Processed',
    value: statsData.value?.totalClaims.toString() || '0',
    description: 'Claims handled and resolved',
    icon: '📊',
    iconBg: 'bg-green-100',
    textColor: 'text-green-600',
    bgColor: 'bg-green-50'
  }
])
</script>

<template>
  <main class="min-h-screen pt-20 pb-12 bg-gradient-to-br from-gray-50 via-blue-50 to-gray-50">
    <!-- Hero Section -->
    <section class="px-6 py-8 text-center">
      <div class="max-w-4xl mx-auto">
        <div class="inline-flex items-center px-4 py-2 mb-6 text-sm font-medium text-blue-700 bg-blue-100 rounded-full">
          <span class="mr-2">🚀</span>
          Welcome to Your Insurance Hub
        </div>
        <h1 class="mb-6 text-6xl font-extrabold leading-tight text-gray-900">
          Welcome to
          <span class="text-transparent font-extrabold bg-clip-text bg-gradient-to-r from-blue-600 to-blue-800"> Insurance</span>
        </h1>
        <p class="max-w-2xl mx-auto mb-8 text-xl text-gray-600">
          Your comprehensive travel insurance management platform.
        </p>
      </div>
    </section>

    <!-- Statistics Section -->
    <section class="px-6">
      <div class="max-w-6xl mx-auto">
        <div class="mb-12 text-center">
          <h2 class="mb-3 text-4xl font-bold text-gray-900">
            Platform Statistics
          </h2>
          <p class="text-lg text-gray-600">Real-time insights into our insurance operations</p>
        </div>

        <div class="grid gap-6 md:grid-cols-3">
          <div
            v-for="(stat, index) in stats"
            :key="index"
            class="relative p-8 overflow-hidden transition-all duration-300 transform bg-white shadow-lg rounded-2xl hover:shadow-2xl hover:-translate-y-2 group"
          >
            <!-- Background decoration -->
            <div class="absolute top-0 right-0 w-32 h-32 transition-transform duration-300 opacity-10 group-hover:scale-110" :class="stat.iconBg"></div>

            <!-- Icon -->
            <div class="absolute top-6 right-6">
              <div
                :class="stat.iconBg"
                class="flex items-center justify-center w-16 h-16 transition-transform duration-300 shadow-md rounded-2xl group-hover:scale-110 group-hover:rotate-6"
              >
                <span class="text-3xl">{{ stat.icon }}</span>
              </div>
            </div>

            <!-- Content -->
            <div class="pr-20">
              <h3 class="mb-3 text-sm font-semibold tracking-wide text-gray-500 uppercase">
                {{ stat.title }}
              </h3>
              <p
                :class="stat.textColor"
                class="mb-3 text-5xl font-extrabold"
              >
                {{ stat.value }}
              </p>
              <p class="text-sm leading-relaxed text-gray-600">
                {{ stat.description }}
              </p>
            </div>

            <!-- Progress bar decoration -->
            <div class="absolute bottom-0 left-0 right-0 h-1 transition-all duration-300 group-hover:h-2" :class="stat.iconBg"></div>
          </div>
        </div>
      </div>
    </section>
  </main>
</template>
