<script setup lang="ts">
import { reactive, onMounted } from 'vue';
import { useRouter } from 'vue-router';
import { usePolicyStore } from '@/stores/policy/policy.store';
import VPolicyForm from '@/components/policy/VPolicyForm.vue';
import type { CreatePolicyRequest } from '@/interfaces/policy.interface';
import { useAuthStore } from '@/stores/auth/auth.store';

const router = useRouter();
const policyStore = usePolicyStore();
const authStore = useAuthStore();

const policyModel = reactive<Omit<CreatePolicyRequest, 'insurancePlanId'>>({
  userId: '',
  bookingId: '',
  service: '',
});

onMounted(() => {
  if (authStore.user?.id) {
    policyModel.userId = authStore.user.id;
  }
});

const handleCreatePolicy = async (payload: CreatePolicyRequest) => {
  const newPolicy = await policyStore.createPolicy(payload);

  if (newPolicy) {
    router.push(`/policies/${newPolicy.id}`);
  }
};
</script>

<template>
  <main class="min-h-screen pt-20 pb-12 bg-gradient-to-br from-gray-50 via-blue-50 to-gray-50">
    <div class="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">

      <div class="bg-white rounded-2xl shadow-xl p-6 md:p-8 border border-gray-100">
        <div class="mb-6 pb-4 border-b">
          <h1 class="text-3xl font-extrabold text-gray-900 mb-1">
            Create Policy
          </h1>
          <p class="text-lg text-gray-600">
            Add a new policy to the system
          </p>
        </div>

        <VPolicyForm
          :policy-model="policyModel"
          :action="handleCreatePolicy"
        />
      </div>
    </div>
  </main>
</template>
