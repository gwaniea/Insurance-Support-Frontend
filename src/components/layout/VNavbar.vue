<script setup lang="ts">
import { RouterLink, useRoute } from 'vue-router'
import { computed } from 'vue'
import { useAuthStore } from '@/stores/auth/auth.store'
import { isInsuranceModuleAllowed } from '@/lib/rbac'
import VLogoutButton from '@/components/auth/VLogoutButton.vue'

const route = useRoute()
const authStore = useAuthStore()

const isLoggedIn = computed(() => !!authStore.token && !!authStore.user)
const canAccessInsurance = computed(() => isInsuranceModuleAllowed())

const logoLink = computed(() => isLoggedIn.value ? '/dashboard' : '/')

// Menu khusus modul Insurance
const insuranceNavItems = [
  { path: '/insuranceplans', label: 'Plans', icon: '📋', roles: ['Superadmin', 'Customer', 'InsuranceProvider'] },
  { path: '/policies', label: 'Policy', icon: '🛡️', roles: ['Superadmin', 'Customer'] },
  { path: '/claims', label: 'Claim', icon: '📊', roles: ['Superadmin', 'InsuranceProvider'] },
  { path: '/statistics', label: 'Stats', icon: '📈', roles: ['Superadmin', 'InsuranceProvider'] }
]

const filteredInsuranceItems = computed(() => {
  if (!isLoggedIn.value || !authStore.user?.role) return []
  return insuranceNavItems.filter(item => item.roles.includes(authStore.user!.role))
})

const getLinkClass = (path: string) => {
  const isActive = route.path.startsWith(path)
  return isActive
    ? 'relative px-3 py-2 text-blue-600 font-bold bg-blue-50 rounded-lg transition-all flex items-center gap-2'
    : 'relative px-3 py-2 text-gray-600 font-medium hover:text-blue-600 hover:bg-gray-50 rounded-lg transition-all flex items-center gap-2'
}
</script>

<template>
  <header class="fixed top-0 left-0 right-0 z-50 bg-white/95 backdrop-blur-md shadow-sm border-b border-gray-100">
    <div class="flex items-center justify-between px-4 sm:px-8 py-3 mx-auto max-w-7xl h-[72px]">

      <div class="flex items-center gap-3 sm:gap-5">
        
        <RouterLink 
          to="/" 
          class="flex items-center justify-center w-10 h-10 text-gray-500 hover:text-blue-600 hover:bg-blue-50 border border-transparent hover:border-blue-100 rounded-xl transition-all duration-200 group"
          title="Kembali ke Portal Utama"
        >
          <svg xmlns="http://www.w3.org/2000/svg" class="h-6 w-6 group-hover:scale-110 transition-transform" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6 0a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1m-6 0h6" />
          </svg>
        </RouterLink>

        <div class="h-8 w-px bg-gray-200 hidden sm:block"></div>

        <RouterLink to="/dashboard" class="flex items-center gap-3 group shrink-0">
          <div class="flex items-center justify-center w-10 h-10 bg-gradient-to-br from-blue-600 to-blue-500 rounded-xl shadow-blue-200 shadow-lg">
            <span class="text-2xl">🛡️</span>
          </div>
          <div class="flex-col hidden sm:flex">
            <span class="text-xl font-extrabold text-gray-900 tracking-tight">Insurance</span>
            <span class="text-[10px] font-semibold text-blue-600 uppercase tracking-wider">System</span>
          </div>
        </RouterLink>
      </div>

      <nav v-if="isLoggedIn" class="hidden md:flex items-center gap-6">
        <RouterLink to="/support-tickets" :class="getLinkClass('/support-tickets')">
          <span>🎧</span>
          <span>Support Tickets</span>
        </RouterLink>

        <div v-if="canAccessInsurance" class="h-6 w-px bg-gray-300"></div>

        <template v-if="canAccessInsurance">
          <RouterLink
            v-for="item in filteredInsuranceItems"
            :key="item.path"
            :to="item.path"
            :class="getLinkClass(item.path)"
          >
            <span>{{ item.icon }}</span>
            <span>{{ item.label }}</span>
          </RouterLink>
        </template>
      </nav>

      <div class="flex items-center gap-4">
        <div v-if="isLoggedIn" class="flex items-center gap-4 pl-4 border-l border-gray-200">
          <div class="hidden md:flex flex-col items-end">
            <span class="text-sm font-bold text-gray-800">{{ authStore.user?.username }}</span>
            <span class="text-[10px] font-bold text-white bg-blue-600 px-2 py-0.5 rounded-full">{{ authStore.user?.role }}</span>
          </div>
          <VLogoutButton />
        </div>

        <div v-else class="flex gap-3">
          <RouterLink to="/login" class="px-5 py-2.5 text-sm font-bold text-gray-700 hover:text-blue-600">Login</RouterLink>
          <RouterLink to="/register" class="px-5 py-2.5 text-sm font-bold text-white bg-blue-600 hover:bg-blue-700 rounded-xl shadow-lg">Register</RouterLink>
        </div>
      </div>

    </div>
  </header>
</template>