<script setup lang="ts">
import type { ColumnDef } from '@tanstack/vue-table'
import { h, onMounted, ref, resolveComponent } from 'vue'
import VButton from '@/components/common/VButton.vue'
import VDataTable from '@/components/common/VDataTable.vue'
import type { Policy } from '@/interfaces/policy.interface'
import { usePolicyStore } from '@/stores/policy/policy.store'
import { RouterLink } from 'vue-router'

const policyStore = usePolicyStore()
const searchQuery = ref('');

const fetchPoliciesWithSearch = async (query: string) => {
  await policyStore.fetchPolicies(query);
};

const SERVICE_VALUE_TO_DISPLAY_MAPPING: Record<string, string> = {
  'Flight': 'Flight',
  'Rentals': 'Rentals',
  'Accommodation': 'Accommodation',
  'Package': 'Tour Package',
};

const formatCurrency = (value: number | null) => {
  if (value == null) return '-';
  return new Intl.NumberFormat('id-ID', {
    style: 'currency',
    currency: 'IDR',
    minimumFractionDigits: 0
  }).format(value);
};

const columns: ColumnDef<Policy>[] = [
  {
    accessorKey: 'id',
    header: 'Policy ID',
    cell: (info) => info.getValue(),
  },
  {
    accessorKey: 'bookingId', // 1. Menambahkan Booking ID
    header: 'Booking ID',
    cell: (info) => info.getValue(),
  },
  {
    accessorKey: 'userId',
    header: 'Customer ID', // Disesuaikan labelnya
    cell: (info) => info.getValue(),
  },
  {
    accessorKey: 'service',
    header: 'Service',
    cell: (info) => {
      const serviceValue = info.getValue() as string;
      return SERVICE_VALUE_TO_DISPLAY_MAPPING[serviceValue] ?? serviceValue;
    },
  },
  {
    accessorKey: 'totalPrice', // 2. Menambahkan Total Price
    header: 'Total Price',
    cell: (info) => {
          const value = info.getValue() as number | null;
          return value != null
            ? new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR' }).format(value)
            : '-';
    },
  },
  {
    accessorKey: 'plansAmount',
    header: 'Plan Amount',
    cell: (info) => info.getValue(),
  },
  {
    accessorKey: 'totalCoverage',
    header: 'Coverage Amount',
    cell: (info) => {
          const value = info.getValue() as number | null;
          return value != null
            ? new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR' }).format(value)
            : '-';
    },
  },
  {
    accessorKey: 'status',
    header: 'Status',
    cell: (info) => info.getValue(),
  },
  {
    id: 'actions',
    header: 'Actions',
    cell: (info) => {
      const policy = info.row.original
      const RouterLink = resolveComponent('RouterLink')
      return h('div', { class: 'flex gap-2 w-full' }, [
        h(
          RouterLink,
          { to: `/policies/${policy.id}`, class: 'flex-1'},
          {
            default: () =>
              h(VButton,
                { class: 'w-auto px-4 bg-blue-500 hover:bg-blue-600 text-white' },
                { default: () => 'View' },
              ),
          },
        ),
      ])
    }
  }
]

onMounted(async () => {
  await fetchPoliciesWithSearch('');
})
</script>

<template>
  <main class="min-h-screen pt-20 pb-12 bg-gradient-to-br from-gray-50 via-blue-50 to-gray-50">
    <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">

      <!-- Page Header -->
      <div class="mb-8 animate-fade-in">
        <div class="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
          <div>
            <h1 class="text-4xl font-extrabold text-gray-900 mb-2">
              Daftar Policy
            </h1>
            <p class="text-lg text-gray-600">
              Kelola dan lihat semua policy yang telah dibuat
            </p>
          </div>

          <!-- Tombol Create Policy Baru -->
          <RouterLink to="/policies/create">
            <VButton class="flex items-center gap-2 bg-gradient-to-r from-blue-600 to-blue-700 hover:from-blue-700 hover:to-blue-800 text-white px-6 py-3 rounded-xl font-semibold shadow-lg hover:shadow-xl transition-all duration-200 transform hover:-translate-y-0.5">
              <span class="text-xl">+</span>
              <span>Buat Policy Baru</span>
            </VButton>
          </RouterLink>
        </div>
      </div>

      <!-- Data Table Section -->
      <div class="bg-white rounded-2xl shadow-xl overflow-hidden border border-gray-100 animate-scale-in">
        <div class="p-6">
          <VDataTable
            :data="policyStore.policies"
            :columns="columns"
            :page-size="10"
            show-global-filter
            :global-filter-value="searchQuery"
            @update:global-filter-value="searchQuery = $event"
            :search-action="fetchPoliciesWithSearch"
          />
        </div>
      </div>

    </div>
  </main>
</template>

<style scoped>
/* Animasi yang sama dari InsurancePlanView */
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
}
</style>
