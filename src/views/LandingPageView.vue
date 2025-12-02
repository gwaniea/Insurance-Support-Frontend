<script setup lang="ts">
import { ref, computed } from 'vue'
import { RouterLink } from 'vue-router'

// Hanya ambil URL eksternal dari ENV
const urls = {
  accommodation: import.meta.env.VITE_ACCOMMODATION_FE_URL,
  vehicle: import.meta.env.VITE_VEHICLE_FE_URL,
  flight: import.meta.env.VITE_FLIGHT_FE_URL,
  tour: import.meta.env.VITE_TOUR_FE_URL,
}

// Helper untuk mengecek apakah link internal atau eksternal
const isInternal = (path: string) => path.startsWith('/')

const services = ref([
  {
    title: 'Accommodation Service',
    description: 'Booking hotel dan penginapan nyaman.',
    url: urls.accommodation,
    icon: '🏨',
    color: 'bg-indigo-50 text-indigo-600 border-indigo-200',
    btnColor: 'bg-indigo-600 hover:bg-indigo-700'
  },
  {
    title: 'Vehicle Rental Service',
    description: 'Sewa kendaraan untuk perjalanan darat.',
    url: urls.vehicle,
    icon: '🚗',
    color: 'bg-orange-50 text-orange-600 border-orange-200',
    btnColor: 'bg-orange-600 hover:bg-orange-700'
  },
  {
    title: 'Insurance Service',
    description: 'Proteksi perjalanan dan asuransi jiwa.',
    url: '/dashboard', // INTERNAL LINK (ke Dashboard HomeView)
    icon: '🛡️',
    color: 'bg-blue-50 text-blue-600 border-blue-200',
    btnColor: 'bg-blue-600 hover:bg-blue-700'
  },
  {
    title: 'Flight Service',
    description: 'Tiket pesawat domestik dan internasional.',
    url: urls.flight,
    icon: '✈️',
    color: 'bg-sky-50 text-sky-600 border-sky-200',
    btnColor: 'bg-sky-600 hover:bg-sky-700'
  },
  {
    title: 'Tour Package Service',
    description: 'Paket liburan lengkap dan terjangkau.',
    url: urls.tour,
    icon: '🏝️',
    color: 'bg-green-50 text-green-600 border-green-200',
    btnColor: 'bg-green-600 hover:bg-green-700'
  },
  {
    title: 'Top-up Service',
    description: 'Isi ulang saldo e-wallet dengan mudah.',
    url: urls.accommodation, // Share Port dengan Accommodation
    icon: '💳',
    color: 'bg-purple-50 text-purple-600 border-purple-200',
    btnColor: 'bg-purple-600 hover:bg-purple-700'
  },
  {
    title: 'Profile Service',
    description: 'Kelola data diri dan preferensi akun.',
    url: urls.vehicle, // Share Port dengan Vehicle
    icon: '👤',
    color: 'bg-pink-50 text-pink-600 border-pink-200',
    btnColor: 'bg-pink-600 hover:bg-pink-700'
  },
  {
    title: 'Support Service',
    description: 'Pusat bantuan dan tiket keluhan.',
    url: '/support-tickets', // INTERNAL LINK
    icon: '🎧',
    color: 'bg-teal-50 text-teal-600 border-teal-200',
    btnColor: 'bg-teal-600 hover:bg-teal-700'
  },
  {
    title: 'Bill Service',
    description: 'Cek dan bayar tagihan perjalanan.',
    url: urls.flight, // Share Port dengan Flight
    icon: '🧾',
    color: 'bg-yellow-50 text-yellow-600 border-yellow-200',
    btnColor: 'bg-yellow-600 hover:bg-yellow-700'
  },
  {
    title: 'Loyalty Service',
    description: 'Poin reward dan membership eksklusif.',
    url: urls.tour, // Share Port dengan Tour
    icon: '🎖️',
    color: 'bg-rose-50 text-rose-600 border-rose-200',
    btnColor: 'bg-rose-600 hover:bg-rose-700'
  },
])
</script>

<template>
  <main class="min-h-screen pt-24 pb-12 bg-gradient-to-br from-gray-50 via-blue-50 to-gray-50">
    <section class="px-6 py-8 text-center animate-fade-in">
      <div class="max-w-4xl mx-auto">
        <div class="inline-flex items-center px-4 py-2 mb-6 text-sm font-medium text-blue-700 bg-blue-100 rounded-full">
          <span class="mr-2">🌐</span>
          Integrated Travel Platform
        </div>
        <h1 class="mb-4 text-5xl font-extrabold leading-tight text-gray-900">
          Our <span class="text-transparent bg-clip-text bg-gradient-to-r from-blue-600 to-purple-600">Services</span>
        </h1>
        <p class="max-w-2xl mx-auto mb-8 text-lg text-gray-600">
          Akses seluruh layanan ekosistem travel kami melalui portal terpadu ini.
        </p>
      </div>
    </section>

    <section class="px-6 max-w-7xl mx-auto">
      <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
        
        <div 
          v-for="(service, index) in services" 
          :key="index"
          class="bg-white rounded-2xl p-6 shadow-lg border border-gray-100 hover:shadow-2xl hover:-translate-y-1 transition-all duration-300 flex flex-col justify-between"
        >
          <div>
            <div 
              class="w-14 h-14 rounded-2xl flex items-center justify-center text-3xl mb-4 shadow-sm"
              :class="service.color"
            >
              {{ service.icon }}
            </div>
            <h3 class="text-xl font-bold text-gray-900 mb-2">{{ service.title }}</h3>
            <p class="text-sm text-gray-500 leading-relaxed mb-6">
              {{ service.description }}
            </p>
          </div>

          <RouterLink 
            v-if="isInternal(service.url)"
            :to="service.url"
            class="w-full inline-flex items-center justify-center px-4 py-2.5 text-sm font-semibold text-white rounded-xl shadow-md transition-transform active:scale-95"
            :class="service.btnColor"
          >
            Buka Layanan
          </RouterLink>

          <a 
            v-else
            :href="service.url" 
            class="w-full inline-flex items-center justify-center px-4 py-2.5 text-sm font-semibold text-white rounded-xl shadow-md transition-transform active:scale-95"
            :class="service.btnColor"
          >
            Buka Layanan ↗
          </a>

        </div>

      </div>
    </section>
  </main>
</template>

<style scoped>
.animate-fade-in {
  animation: fadeIn 0.6s ease-out;
}

@keyframes fadeIn {
  from { opacity: 0; transform: translateY(20px); }
  to { opacity: 1; transform: translateY(0); }
}
</style>