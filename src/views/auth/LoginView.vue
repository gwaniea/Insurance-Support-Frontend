<script setup lang="ts">
import { ref } from 'vue';
import { useRouter, RouterLink } from 'vue-router';
import { useAuthStore } from '@/stores/auth/auth.store';
import VInput from '@/components/common/VInput.vue';
import VButton from '@/components/common/VButton.vue';

const router = useRouter();
const authStore = useAuthStore();

const email = ref('');
const password = ref('');

const handleLogin = async () => {
  if (!email.value || !password.value) return;

  try {
    await authStore.login({
      email: email.value,
      password: password.value
    });
    router.push('/dashboard'); 
  } catch (error) {
  }
};
</script>

<template>
  <main class="min-h-screen flex items-center justify-center bg-gradient-to-br from-gray-50 to-blue-50 p-4">
    <div class="w-full max-w-md bg-white rounded-2xl shadow-xl p-8 border border-gray-100">
      <div class="text-center mb-8">
        <h1 class="text-3xl font-extrabold text-blue-600 mb-2">Welcome Back</h1>
        <p class="text-gray-500">Login to manage your insurance</p>
      </div>

      <form @submit.prevent="handleLogin" class="space-y-6">
        <VInput
          id="email"
          label="Email"
          v-model="email"
          type="email"
          required
          placeholder="your@email.com"
        />

        <VInput
          id="password"
          label="Password"
          v-model="password"
          type="password"
          required
          placeholder="Enter your password"
        />

        <VButton
          type="submit"
          :disabled="authStore.loading"
          class="w-full bg-blue-600 hover:bg-blue-700 text-white py-3"
        >
          {{ authStore.loading ? 'Logging in...' : 'Login' }}
        </VButton>
      </form>

      <div class="mt-6 text-center text-sm text-gray-600">
        Don't have an account?
        <RouterLink to="/register" class="text-blue-600 font-semibold hover:underline">
          Register here
        </RouterLink>
      </div>
    </div>
  </main>
</template>
