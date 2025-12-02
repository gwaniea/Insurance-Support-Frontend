<script setup lang="ts">
import { ref, onMounted, computed, watch } from 'vue'
import { useStatisticsStore } from '@/stores/statistics/statistics.store'
import VSelect from '@/components/common/VSelect.vue'

import { Line, Bar } from 'vue-chartjs'
import {
  Chart as ChartJS,
  Title,
  Tooltip,
  Legend,
  LineElement,
  BarElement,
  CategoryScale,
  LinearScale,
  PointElement,
  type ChartOptions
} from 'chart.js'

ChartJS.register(
  Title,
  Tooltip,
  Legend,
  LineElement,
  BarElement,
  CategoryScale,
  LinearScale,
  PointElement
)

const statisticsStore = useStatisticsStore()

const timePeriod = ref('3 Months')
const service = ref('All Services')

const timePeriodOptions = ['3 Months', '6 Months', '12 Months']
const serviceOptions = [
  'All Services',
  'Accommodation',
  'Flight',
  'Tour Package',
  'Rental'
]

// --- Line Chart Configuration ---
const chartData = computed(() => {
  const labels =
    statisticsStore.statisticsData?.dataPoints.map((dp) => dp.label) ?? []
  const data =
    statisticsStore.statisticsData?.dataPoints.map((dp) => dp.count) ?? []

  return {
    labels: labels,
    datasets: [
      {
        label: 'Insurance Plans Ordered',
        data: data,
        fill: false,
        borderColor: '#3B82F6',
        backgroundColor: '#3B82F6',
        tension: 0.1
      }
    ]
  }
})

const chartOptions = ref<ChartOptions<'line'>>({
  responsive: true,
  maintainAspectRatio: false,
  plugins: {
    legend: {
      position: 'top'
    },
    title: {
      display: false
    }
  },
  scales: {
    y: {
      beginAtZero: true,
      title: {
        display: true,
        text: 'Number of Insurance Plans Ordered'
      }
    },
    x: {
      title: {
        display: true,
        text: 'Time (Months)'
      }
    }
  }
})

// --- Bar Chart Configuration ---
const barChartData = computed(() => {
  const rawData = statisticsStore.serviceDistribution || [];
  
  const labels = rawData.map(d => d.label);
  const data = rawData.map(d => d.count);
  
  // Warna berbeda untuk tiap bar
  const backgroundColors = ['#60A5FA', '#34D399', '#F87171', '#FBBF24', '#A78BFA'];

  return {
    labels: labels,
    datasets: [
      {
        label: 'Total Ordered Plans',
        data: data,
        backgroundColor: backgroundColors.slice(0, data.length),
        borderRadius: 6,
      }
    ]
  }
})

const barChartOptions = ref<ChartOptions<'bar'>>({
  responsive: true,
  maintainAspectRatio: false,
  plugins: {
    legend: {
      display: false
    },
    title: {
      display: true,
      text: 'Total Distribution by Service (All Time)'
    }
  },
  scales: {
    y: {
      beginAtZero: true,
      title: { display: true, text: 'Total Plans' }
    }
  }
})

const fetchData = () => {
  statisticsStore.fetchStatistics(timePeriod.value, service.value)
}

onMounted(() => {
    fetchData();
    statisticsStore.fetchServiceDistribution(); 
})

watch([timePeriod, service], fetchData)
</script>

<template>
  <main
    class="min-h-screen pt-20 pb-12 bg-gradient-to-br from-gray-50 via-blue-50 to-gray-50"
  >
    <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
      
      <div class="animate-fade-in">
        <h1 class="text-4xl font-extrabold text-gray-900 mb-2">
          Insurance Plan Statistics
        </h1>
        <p class="text-lg text-gray-600">
          Analisis performa penjualan asuransi.
        </p>
      </div>

      <div
        class="bg-white rounded-2xl shadow-xl p-6 border border-gray-100 animate-scale-in"
      >
        <h2 class="text-lg font-semibold text-gray-800 mb-4">Filters (For Trend Chart)</h2>
        <div class="grid grid-cols-1 md:grid-cols-2 gap-6">
          <VSelect
            id="timePeriod"
            label="Time Period"
            v-model="timePeriod"
            :options="timePeriodOptions"
          />
          <VSelect
            id="service"
            label="Service"
            v-model="service"
            :options="serviceOptions"
          />
        </div>
      </div>

      <div class="grid grid-cols-1 lg:grid-cols-2 gap-8">
          
          <div class="bg-white rounded-2xl shadow-xl p-6 md:p-8 border border-gray-100 animate-scale-in">
            <h2 class="text-xl font-bold text-gray-800 mb-6">
              Orders Over Time
              <span class="text-base font-medium text-gray-500">({{ timePeriod }})</span>
            </h2>
            
            <div class="relative h-[350px]">
               <div v-if="statisticsStore.loading" class="absolute inset-0 flex items-center justify-center bg-white/50 z-10">
                    <p class="text-gray-600 font-semibold">Loading chart data...</p>
               </div>
               
               <Line 
                 v-if="!statisticsStore.loading && statisticsStore.statisticsData" 
                 :data="chartData" 
                 :options="chartOptions" 
               />
               
               <div
                 v-if="!statisticsStore.loading && statisticsStore.statisticsData?.dataPoints.length === 0"
                 class="absolute inset-0 flex items-center justify-center text-gray-500"
               >
                 No data available for the selected filters.
               </div>
            </div>
          </div>

          <div class="bg-white rounded-2xl shadow-xl p-6 md:p-8 border border-gray-100 animate-scale-in" style="animation-delay: 0.2s;">
            <h2 class="text-xl font-bold text-gray-800 mb-6">
              Total Orders by Category
              <span class="text-base font-medium text-gray-500">(All Time)</span>
            </h2>
            
            <div class="relative h-[350px]">
               <Bar 
                 v-if="statisticsStore.serviceDistribution?.length > 0" 
                 :data="barChartData" 
                 :options="barChartOptions" 
               />
               <div v-else class="absolute inset-0 flex items-center justify-center text-gray-500">
                 No data available.
               </div>
            </div>
          </div>

      </div>
    </div>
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

@keyframes scaleIn {
  from {
    opacity: 0;
    transform: scale(0.95);
  }
  to {
    opacity: 1;
    transform: scale(1);
  }
}

.animate-fade-in {
  animation: fadeIn 0.5s ease-out;
}

.animate-scale-in {
  animation: scaleIn 0.3s ease-out;
  animation-delay: 0.1s;
  animation-fill-mode: backwards;
}
</style>