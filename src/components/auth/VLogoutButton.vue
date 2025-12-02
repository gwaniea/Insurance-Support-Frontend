<script setup lang="ts">
import VButton from '../common/VButton.vue'
import { useAuthStore } from '@/stores/auth/auth.store'
import { useRouter } from 'vue-router'

const authStore = useAuthStore()
const router = useRouter()

function handleLogout() {
  authStore.logout()
  router.push('/login')
}
</script>

<template>
  <VButton
    @click="handleLogout"
    class="bg-red-100 text-red-600 hover:bg-red-200 px-4 py-2 text-sm rounded-lg transition-colors"
  >
    Logout
  </VButton>
</template>
