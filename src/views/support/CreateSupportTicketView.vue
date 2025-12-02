<script setup lang="ts">
import { reactive, watch, computed } from 'vue';
import { useRouter } from 'vue-router';
import { useSupportStore } from '@/stores/support/support.store';
import { usePolicyStore } from '@/stores/policy/policy.store';
import VInput from '@/components/common/VInput.vue';
import VSelect from '@/components/common/VSelect.vue';
import VTextArea from '@/components/common/VTextArea.vue';
import VButton from '@/components/common/VButton.vue';
import type { CreateSupportTicketRequest } from '@/interfaces/support.interface';
import { toast } from 'vue-sonner';

const router = useRouter();
const supportStore = useSupportStore();
const policyStore = usePolicyStore();

const form = reactive<CreateSupportTicketRequest>({
    subject: '',
    externalServiceSource: '',
    externalBookingId: '',
    messageBody: ''
});

const serviceOptions = [
    'Insurance',
    'Flight',
    'Accommodation',
    'Rentals',
    'Package'
];

// Helper untuk format mata uang (opsional, untuk mempercantik label Policy)
const formatCurrency = (value: number) => {
    return new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR', minimumFractionDigits: 0 }).format(value);
};

// --- LOGIKA BARU ---

// 1. Watcher: Reset state dan fetch data baru
watch(() => form.externalServiceSource, async (newService) => {
  // Reset pilihan ID setiap kali layanan berubah
  form.externalBookingId = '';

  // PENTING: Kosongkan data booking lama di store untuk mencegah "Ghost Data" (VR000006 muncul di service lain)
  policyStore.externalBookings = [];

  if (newService) {
    // Mapping nama service jika perlu (contoh: 'Package' -> 'Tour Package')
    let serviceKey = newService;
    if (newService === 'Package') serviceKey = 'Tour Package';

    // Fetch data baru
    await policyStore.fetchExternalBookings(serviceKey);
  }
});

// 2. Computed: Generate opsi dropdown dengan mapping yang aman
const bookingOptions = computed(() => {
  const bookings = policyStore.externalBookings;

  // Jika tidak ada data, kembalikan array kosong agar dropdown bersih
  if (!bookings || bookings.length === 0) return [];

  return bookings.map(booking => {
    let details = '';
    let id = booking.id || booking.bookingCode || booking.bookingID; // Fallback ID

    // Safety Check: Pastikan ID ada
    if (!id) id = 'Unknown ID';

    // Logika Mapping Tampilan per Service
    // Kita menggunakan Optional Chaining (?.) untuk mencegah error "undefined"
    if (form.externalServiceSource === 'Rentals') {
      const vehicle = booking.vehicle?.model || 'Vehicle';
      const loc = booking.pickUpLocation || '-';
      details = `${vehicle} - ${loc}`;

    } else if (form.externalServiceSource === 'Accommodation') {
      const prop = booking.propertyName || 'Property';
      const room = booking.roomName || 'Room';
      details = `${prop} (${room})`;

    } else if (form.externalServiceSource === 'Flight') {
      const route = booking.route || 'Route';
      const airline = booking.airlineName || 'Airline';
      details = `${route} (${airline})`;

    } else if (form.externalServiceSource === 'Package') {
      details = booking.packageName || 'Package Name';

    } else if (form.externalServiceSource === 'Insurance') {
      // LOGIC KHUSUS INSURANCE: Menampilkan Policy ID & Coverage
      const status = booking.status || '-';
      const coverage = booking.totalCoverage ? formatCurrency(booking.totalCoverage) : '0';
      const plans = booking.orderedPlans ? booking.orderedPlans.length : 0;

      // Format: [Status] - [Jml Plan] Plans - [Coverage]
      details = `${status} - ${plans} Plan(s) - ${coverage}`;
    }

    return {
      value: id,
      label: `${id} - ${details}`
    };
  });
});

const handleSubmit = async () => {
    if (!form.externalBookingId) {
        toast.error("Mohon pilih ID Referensi terlebih dahulu");
        return;
    }

    const success = await supportStore.createTicket(form);
    if (success) {
        router.push('/support-tickets');
    }
};

const handleCancel = () => {
    router.back();
};
</script>

<template>
    <main class="min-h-screen pt-20 pb-12 bg-gradient-to-br from-gray-50 via-blue-50 to-gray-50">
        <div class="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8">
            <div class="bg-white rounded-2xl shadow-xl p-6 md:p-8 border border-gray-100">

                <div class="mb-6 pb-4 border-b">
                    <h1 class="text-3xl font-extrabold text-gray-900 mb-1">
                        Buat Tiket Bantuan
                    </h1>
                    <p class="text-lg text-gray-600">
                        Laporkan masalah terkait policy asuransi atau booking dari layanan lain.
                    </p>
                </div>

                <form @submit.prevent="handleSubmit" class="flex flex-col gap-6">

                    <VInput
                        id="subject"
                        label="Subjek Keluhan"
                        v-model="form.subject"
                        placeholder="Contoh: Kendala Refund, Polis Tidak Muncul"
                        required
                    />

                    <VSelect
                        id="serviceSource"
                        label="Jenis Layanan"
                        v-model="form.externalServiceSource"
                        required
                    >
                        <option value="" disabled selected>Pilih Layanan</option>
                        <option v-for="opt in serviceOptions" :key="opt" :value="opt">
                            {{ opt }}
                        </option>
                    </VSelect>

                    <div class="flex flex-col gap-2 w-full">
                        <label class="text-sm font-semibold text-gray-700 tracking-wide">
                            ID Referensi (Booking / Policy) <span class="text-red-500">*</span>
                        </label>

                        <select
                            id="bookingId"
                            v-model="form.externalBookingId"
                            :disabled="!form.externalServiceSource || policyStore.loading"
                            class="px-4 py-3 pr-10 text-sm border-2 border-gray-200 rounded-xl bg-white transition-all duration-200 focus:outline-none focus:border-blue-500 focus:ring-4 focus:ring-blue-100 disabled:bg-gray-100 disabled:cursor-not-allowed hover:border-gray-300 appearance-none cursor-pointer"
                            style="background-image: url('data:image/svg+xml;charset=UTF-8,%3csvg xmlns=%27http://www.w3.org/2000/svg%27 viewBox=%270 0 24 24%27 fill=%27none%27 stroke=%27%23666%27 stroke-width=%272%27 stroke-linecap=%27round%27 stroke-linejoin=%27round%27%3e%3cpolyline points=%276 9 12 15 18 9%27%3e%3c/polyline%3e%3c/svg%3e'); background-repeat: no-repeat; background-position: right 0.75rem center; background-size: 1.25rem;"
                            required
                        >
                            <option value="" disabled selected>
                                {{ policyStore.loading ? 'Memuat data...' : (form.externalServiceSource ? 'Pilih ID Referensi' : 'Pilih Jenis Layanan Terlebih Dahulu') }}
                            </option>
                            <option v-for="option in bookingOptions" :key="option.value" :value="option.value">
                                {{ option.label }}
                            </option>
                        </select>

                        <p v-if="form.externalServiceSource && !policyStore.loading && bookingOptions.length === 0" class="text-xs text-red-500 mt-1">
                            Tidak ada data ditemukan untuk layanan ini pada akun Anda.
                        </p>
                    </div>

                    <VTextArea
                        id="message"
                        label="Pesan / Deskripsi Masalah"
                        v-model="form.messageBody"
                        placeholder="Jelaskan detail masalah Anda di sini..."
                        required
                    />

                    <div class="flex justify-end gap-4 pt-6 border-t mt-4">
                        <VButton
                            type="button"
                            @click="handleCancel"
                            class="w-auto px-6 bg-gray-200 hover:bg-gray-300 text-gray-800"
                            :disabled="supportStore.loading"
                        >
                            Batal
                        </VButton>
                        <VButton
                            type="submit"
                            class="w-auto px-6 bg-blue-600 hover:bg-blue-700 text-white"
                            :disabled="supportStore.loading"
                        >
                            {{ supportStore.loading ? 'Mengirim...' : 'Kirim Tiket' }}
                        </VButton>
                    </div>

                </form>
            </div>
        </div>
    </main>
</template>
