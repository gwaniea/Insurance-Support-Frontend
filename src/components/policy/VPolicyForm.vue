<script setup lang="ts">
import { computed, onMounted, type PropType, toRefs, ref, watch } from 'vue';
import { useInsurancePlanStore } from '@/stores/insuranceplan/insuranceplan.store';
import { usePolicyStore } from '@/stores/policy/policy.store'; // Import policy store
import type { CreatePolicyRequest } from '@/interfaces/policy.interface';
import VInput from '@/components/common/VInput.vue';
import VSelect from '@/components/common/VSelect.vue';
import VButton from '@/components/common/VButton.vue';
import { toast } from 'vue-sonner';

const props = defineProps({
  action: {
    type: Function as PropType<(data: CreatePolicyRequest) => Promise<void>>,
    required: true
  },
  policyModel: {
    type: Object as PropType<Omit<CreatePolicyRequest, 'insurancePlanId'>>,
    required: true,
  }
});

const insurancePlanStore = useInsurancePlanStore();
const policyStore = usePolicyStore(); // Init policy store

const { policyModel: model } = toRefs(props);

const selectedPlans = ref<string[]>(['']);

const serviceOptions = ['Accommodation', 'Flight', 'Package', 'Rentals'];

// --- LOGIC BARU: Fetch Booking ID ---

// Watch perubahan pada Service
watch(() => model.value.service, async (newService) => {
  if (newService) {
    // Reset booking ID saat ganti service
    model.value.bookingId = '';

    // Mapping nama service agar sesuai dengan logic Store
    const serviceKey = newService === 'Package' ? 'Tour Package' : newService;

    // Fetch booking dari external API via store
    await policyStore.fetchExternalBookings(serviceKey);
  }
});

// Computed untuk opsi Booking ID (Dropdown)
const bookingOptions = computed(() => {
  const bookings = policyStore.externalBookings;
  if (!bookings || bookings.length === 0) return [];

  return bookings.map(booking => {
    let label = '';

    // Formatting Label berdasarkan Tipe Service (karena struktur JSON beda-beda)
    if (model.value.service === 'Rentals') {
      // RentalBookingResponseDTO
      label = `${booking.vehicle?.model || 'Vehicle'} - ${booking.pickUpLocation}`;
    } else if (model.value.service === 'Accommodation') {
      // BookingResponseDTO (Accommodation)
      label = `${booking.propertyName} (${booking.roomName})`;
    } else if (model.value.service === 'Flight') {
      // BookingResponseDTO (Flight)
      label = `${booking.route} (${booking.airlineName})`;
    } else if (model.value.service === 'Package') {
      // ReadPackageDto (Tour Package)
      // Note: Package BE return id as id, package name as packageName
      label = `${booking.packageName}`;
    } else {
      label = 'Unknown Details';
    }

    return {
      value: booking.id || booking.bookingCode || booking.bookingID, // Fallback ID fields
      label: `${booking.id || booking.bookingCode || booking.bookingID} - ${label}`
    };
  });
});
// ------------------------------------

const availablePlansByService = computed(() => {
  if (!model.value.service) {
    return [];
  }

  const serviceToFilterBy = model.value.service === 'Tour Package' ? 'Package' : model.value.service;

  return insurancePlanStore.insurancePlans.filter(plan =>
    plan.applicableService.includes(serviceToFilterBy)
  );
});

const getFilteredPlanOptions = (currentPlanId: string) => {
  return availablePlansByService.value.filter(plan => {
    return plan.id === currentPlanId || !selectedPlans.value.includes(plan.id);
  });
};

const availablePlanCount = computed(() => availablePlansByService.value.length);

onMounted(() => {
  insurancePlanStore.fetchInsurancePlans();
});

const addPlanDropdown = () => {
  if (availablePlansByService.value.length === selectedPlans.value.length) {
    toast.error('Semua insurance plan yang tersedia sudah ditambahkan.');
    return;
  }
  selectedPlans.value.push('');
};

const removePlanDropdown = (index: number) => {
  selectedPlans.value.splice(index, 1);
};

const handleSubmit = () => {
  const validPlans = selectedPlans.value.filter(id => id);

  if (validPlans.length === 0) {
    toast.error('Harap pilih minimal satu insurance plan.');
    return;
  }

  const payload: CreatePolicyRequest = {
    userId: model.value.userId,
    bookingId: model.value.bookingId,
    service: model.value.service,
    insurancePlanId: validPlans
  };

  props.action(payload);
};
</script>

<template>
  <form @submit.prevent="handleSubmit" class="flex flex-col gap-6 py-4">

    <VInput
      id="userId"
      label="User ID"
      v-model="model.userId"
      placeholder="Enter user ID"
      required
      readonly
    />

    <VSelect
      id="service"
      label="Service"
      v-model="model.service"
      required
    >
      <option value="" disabled>Select a service first</option>
      <option v-for="s in serviceOptions" :key="s" :value="s">
        {{ s }}
      </option>
    </VSelect>

    <div class="flex flex-col gap-2 w-full">
      <label class="text-sm font-semibold text-gray-700 tracking-wide">
        Booking / Package ID <span class="text-red-500">*</span>
      </label>

      <select
        id="bookingId"
        v-model="model.bookingId"
        :disabled="!model.service || policyStore.loading"
        class="px-4 py-3 pr-10 text-sm border-2 border-gray-200 rounded-xl bg-white transition-all duration-200 focus:outline-none focus:border-blue-500 focus:ring-4 focus:ring-blue-100 disabled:bg-gray-100 disabled:cursor-not-allowed hover:border-gray-300 appearance-none cursor-pointer"
        style="background-image: url('data:image/svg+xml;charset=UTF-8,%3csvg xmlns=%27http://www.w3.org/2000/svg%27 viewBox=%270 0 24 24%27 fill=%27none%27 stroke=%27%23666%27 stroke-width=%272%27 stroke-linecap=%27round%27 stroke-linejoin=%27round%27%3e%3cpolyline points=%276 9 12 15 18 9%27%3e%3c/polyline%3e%3c/svg%3e'); background-repeat: no-repeat; background-position: right 0.75rem center; background-size: 1.25rem;"
        required
      >
        <option value="" disabled selected>
          {{ policyStore.loading ? 'Loading data...' : (model.service ? 'Select a Booking ID' : 'Select Service First') }}
        </option>
        <option v-for="option in bookingOptions" :key="option.value" :value="option.value">
          {{ option.label }}
        </option>
      </select>
      <p v-if="model.service && !policyStore.loading && bookingOptions.length === 0" class="text-xs text-red-500">
        No bookings found for this service. Please ensure the external service has data.
      </p>
    </div>

    <hr class="border-gray-200" />

    <p v-if="model.service" class="text-sm text-green-600 font-medium">
      {{ availablePlanCount }} insurance plan(s) available for {{ model.service }}
    </p>

    <div>
      <div class="flex justify-between items-center mb-4">
        <label class="text-sm font-semibold text-gray-700 tracking-wide">
          Insurance Plans <span class="text-red-500">*</span>
        </label>
        <VButton
          type="button"
          @click="addPlanDropdown"
          class="w-auto px-4 py-2 bg-green-600 hover:bg-green-700 text-white text-sm"
          :disabled="!model.service"
        >
          + Add Insurance Plan
        </VButton>
      </div>

      <div
        v-if="!model.service"
        class="text-center p-8 bg-gray-50 rounded-lg border-2 border-dashed"
      >
        <span class="text-3xl">📄</span>
        <p class="mt-2 font-semibold text-gray-600">No insurance plans selected</p>
        <p class="text-sm text-gray-500">Please select a service first to see available insurance plans</p>
      </div>

      <div v-else class="flex flex-col gap-4">
        <div
          v-for="(planId, index) in selectedPlans"
          :key="index"
          class="flex items-center gap-3"
        >
          <VSelect
            :id="`plan-${index}`"
            v-model="selectedPlans[index]"
            class="flex-1"
            required
          >
            <option value="" disabled>Select an insurance plan...</option>
            <option
              v-for="plan in getFilteredPlanOptions(planId)"
              :key="plan.id"
              :value="plan.id"
            >
              {{ plan.id }} - {{ plan.planName }}
            </option>
          </VSelect>

          <VButton
            type="button"
            @click="removePlanDropdown(index)"
            class="w-auto px-4 py-3 bg-red-600 hover:bg-red-700 text-white"
            :disabled="selectedPlans.length <= 1"
          >
            Remove
          </VButton>
        </div>
      </div>
    </div>

    <div class="flex justify-end gap-4 pt-6 border-t mt-6">
      <VButton
        type="button"
        @click="$router.push('/policies')"
        class="w-auto px-6 bg-gray-200 hover:bg-gray-300 text-gray-800"
      >
        Cancel
      </VButton>
      <VButton
        type="submit"
        class="w-auto px-6 bg-blue-600 hover:bg-blue-700 text-white"
        :disabled="policyStore.loading"
      >
        {{ policyStore.loading ? 'Creating...' : 'Create Policy' }}
      </VButton>
    </div>
  </form>
</template>
