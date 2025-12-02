<script setup lang="ts">
import VInput from '../common/VInput.vue';
import VTextArea from '../common/VTextArea.vue';
import VButton from '../common/VButton.vue';
import VCheckboxGroup from '../common/VCheckboxGroup.vue';
import { type PropType, watch, toRefs, computed } from 'vue';
import type { InsurancePlanRequest } from '@/interfaces/insuranceplan.interface'

const props = defineProps({
  action: {
    type: Function as PropType<(data: InsurancePlanRequest) => Promise<void>>,
    required: true
  },
  planModel: {
    type: Object as PropType<InsurancePlanRequest>,
    required: true,
  }
})

const model = toRefs(props).planModel;

const emit = defineEmits(['update:modelValue']);

watch(model, (newValue) => {
  emit('update:modelValue', newValue);
}, { deep: true });

const SERVICE_DISPLAY_MAPPING: Record<string, string> = {
  'Flight': 'Flight',
  'Rentals': 'Rentals',
  'Accommodation': 'Accommodation',
  'Tour Package': 'Package',
};
const SERVICE_VALUE_TO_DISPLAY_MAPPING: Record<string, string> = {
  'Flight': 'Flight',
  'Rentals': 'Rentals',
  'Accommodation': 'Accommodation',
  'Package': 'Tour Package',
};
const serviceOptions = ['Flight', 'Rentals', 'Accommodation', 'Tour Package'];


const displayApplicableService = computed({
  get() {
    const currentServices = Array.isArray(model.value.applicableService) ? model.value.applicableService : [];

    return currentServices.map(serviceValue => SERVICE_VALUE_TO_DISPLAY_MAPPING[serviceValue] ?? serviceValue);
  },
  set(newDisplayValues) {
    const newServiceValues = newDisplayValues.map(display => SERVICE_DISPLAY_MAPPING[display] ?? display);

    const uniqueValues = Array.from(new Set(newServiceValues));
    model.value.applicableService = uniqueValues;
  }
});


const handleSubmit = async() => {

  const payload: InsurancePlanRequest = {
    ...model.value,
    applicableService: model.value.applicableService,
  } as InsurancePlanRequest;

  await props.action(payload);
};
</script>

<template>
  <form @submit.prevent="handleSubmit" class="flex flex-col gap-6 py-4">
    <VInput
      v-if="model.id"
      v-model="model.id"
      id="id" name="id"
      label="Insurance Plan ID"
      readonly
      required
    />

    <VInput
      v-model="model.providerId"
      id="providerId"
      name="providerId"
      label="Provider ID"
      readonly
      required
    />

    <VInput v-model="model.planName" id="planName" name="planName" label="Plan Name" required/>

    <div class="grid grid-cols-2 gap-4">
      <VInput v-model="model.price" id="price" name="price" type="number" label="Price (IDR)" required/>
      <VInput v-model="model.coverage" id="coverage" name="coverage" type="number" label="Coverage (IDR)" required/>
    </div>

    <VTextArea v-model="model.coverageDetails" id="coverageDetails" name="coverageDetails" label="Coverage Details" required/>
    <VInput v-model="model.expiredByDays" id="expiredByDays" name="expiredByDays" type="number" label="Expired By Days" required/>

    <VCheckboxGroup
      v-model="displayApplicableService"
      id="applicableServices"
      label="Applicable Services"
      :options="serviceOptions"
      required
    />

    <VButton type="submit" class="w-full bg-blue-600 hover:bg-blue-800 text-white">Simpan Paket Asuransi</VButton>
  </form>
</template>
