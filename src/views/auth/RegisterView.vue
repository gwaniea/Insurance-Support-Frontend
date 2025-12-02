<script setup lang="ts">
import { reactive } from 'vue';
import { useRouter, RouterLink } from 'vue-router';
import { useAuthStore } from '@/stores/auth/auth.store';
import VInput from '@/components/common/VInput.vue';
import VButton from '@/components/common/VButton.vue';
import VSelect from '@/components/common/VSelect.vue';

const router = useRouter();
const authStore = useAuthStore();

const form = reactive({
  username: '',
  password: '',
  name: '',
  email: '',
  gender: true,
  role: 'Customer',
});

// UPDATE: Menambahkan semua role vendor
const roleOptions = [
  'Customer',
  'InsuranceProvider',
  'AccomodationOwner',
  'FlightAirline',
  'TourPackageVendor',
  'RentalVendor'
];

const handleRegister = async () => {
  const success = await authStore.register({
    ...form,
    gender: Boolean(form.gender)
  });

  if (success) {
    router.push('/login');
  }
};
</script>

<template>
  <main class="min-h-screen flex items-center justify-center bg-gradient-to-br from-gray-50 to-blue-50 p-4 py-10">
    <div class="w-full max-w-xl bg-white rounded-2xl shadow-xl p-8 border border-gray-100">
      <div class="text-center mb-8">
        <h1 class="text-3xl font-extrabold text-blue-600 mb-2">Create Account</h1>
        <p class="text-gray-500">Join us to manage your services</p>
      </div>

      <form @submit.prevent="handleRegister" class="grid grid-cols-1 gap-6">
        <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
          <VInput id="username" label="Username" v-model="form.username" required />
          <VInput id="name" label="Full Name" v-model="form.name" required />
        </div>

        <VInput id="email" label="Email" type="email" v-model="form.email" required />
        <VInput id="password" label="Password" type="password" v-model="form.password" required />

        <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div class="flex flex-col gap-2">
            <label class="text-sm font-semibold text-gray-700">Gender *</label>
            <select v-model="form.gender" class="px-4 py-3 border-2 border-gray-200 rounded-xl bg-white">
              <option :value="true">Male</option>
              <option :value="false">Female</option>
            </select>
          </div>

          <VSelect
            id="role"
            label="Role"
            v-model="form.role"
            :options="roleOptions"
          />
        </div>

        <VButton
          type="submit"
          :disabled="authStore.loading"
          class="w-full bg-blue-600 hover:bg-blue-700 text-white py-3 mt-4"
        >
          {{ authStore.loading ? 'Registering...' : 'Register' }}
        </VButton>
      </form>

      <div class="mt-6 text-center text-sm text-gray-600">
        Already have an account?
        <RouterLink to="/login" class="text-blue-600 font-semibold hover:underline">
          Login here
        </RouterLink>
      </div>
    </div>
  </main>
</template>
