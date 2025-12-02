<script setup lang="ts">
import type { ColumnDef } from '@tanstack/vue-table'
import {h, onMounted, ref, resolveComponent} from 'vue'
import VButton from '@/components/common/VButton.vue'
import VDataTable from '@/components/common/VDataTable.vue'
import type { InsurancePlan } from '@/interfaces/insuranceplan.interface'
import { useInsurancePlanStore } from '@/stores/insuranceplan/insuranceplan.store'
import { useAuthStore } from '@/stores/auth/auth.store'
import { format } from 'date-fns'
import { id as localeID } from 'date-fns/locale'

const insurancePlans = useInsurancePlanStore()
const searchQuery = ref('');
const authStore = useAuthStore()

const fetchPlansWithSearch = async (query: string) => {
  await insurancePlans.fetchInsurancePlans(query);
};

const SERVICE_VALUE_TO_DISPLAY_MAPPING: Record<string, string> = {
  'Flight': 'Flight',
  'Rentals': 'Rentals',
  'Accommodation': 'Accommodation',
  'Package': 'Tour Package',
};


const columns: ColumnDef<InsurancePlan>[] = [
  {
    accessorKey: 'id',
    header: 'ID',
    cell: (info) => info.getValue(),
  },
  {
    accessorKey: 'providerId',
    header: 'Provider ID',
    cell: (info) => info.getValue(),
  },
  {
    accessorKey: 'planName',
    header: 'Plan Name',
    cell: (info) => info.getValue(),
  },
  {
    accessorKey: 'price',
    header: 'Price',
    cell: (info) => {
          const value = info.getValue() as number | null;
          return value != null
            ? new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR' }).format(value)
            : '-';
    },
  },
  {
    accessorKey: 'coverage',
    header: 'Coverage',
    cell: (info) => {
      const value = info.getValue() as number | null;
      return value != null
        ? new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR' }).format(value)
        : '-';
    },
  },
  {
    accessorKey: 'applicableService',
    header: 'Applicable Services',
    cell: (info) => {
      const services = info.getValue() as string[];

      const mappedServices = services.map(serviceValue =>
        SERVICE_VALUE_TO_DISPLAY_MAPPING[serviceValue] ?? serviceValue
      );

      return mappedServices.join(', ');
    },
  },
  {
    accessorKey: 'expiredByDays',
    header: 'Duration',
    cell: (info) => {
      const days = info.getValue();
      return `${days} days`;
    }
  },
  {
      accessorKey: 'createdAt',
      header: 'Created At',
      cell: (info) => {
          const dateString = info.getValue() as string;
          if (!dateString) return '-';
          return format(new Date(dateString), 'd MMMM yyyy', { locale: localeID });
      }
    },
  {
      id: 'actions',
      header: 'Actions',
      cell: (info) => {
        const insurancePlan = info.row.original
        const RouterLink = resolveComponent('RouterLink')

        const isCustomer = authStore.user?.role === 'Customer';

        const buttons = [
          h(
            RouterLink,
            { to: `/insuranceplans/${insurancePlan.id}`, class: 'flex-1'},
            {
              default: () =>
                h(VButton,
                  { class: 'w-auto px-4 bg-blue-500 hover:bg-blue-600 text-white' },
                  { default: () => 'View' },
                ),
            },
          )
        ];

        if (!isCustomer) {
          buttons.push(
            h(
              RouterLink,
              { to: `/insuranceplans/${insurancePlan.id}/edit`, class: 'flex-1' },
              {
                default: () =>
                  h(VButton,
                    { class: 'w-auto px-4 bg-green-500 hover:bg-green-600 text-white' },
                    { default: () => 'Edit' },
                  ),
              },
            )
          );
        }

        return h('div', { class: 'flex gap-2 w-full' }, buttons);
      }
    }
]

onMounted(async () => {
  await fetchPlansWithSearch('');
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
              Daftar Insurance Plan
            </h1>
            <p class="text-lg text-gray-600">
              Kelola dan lihat semua paket asuransi yang tersedia
            </p>
          </div>

            <RouterLink
             v-if="authStore.user?.role !== 'Customer'"
             to="/insuranceplans/create"
            >
            <VButton class="flex items-center gap-2 bg-gradient-to-r from-blue-600 to-blue-700 hover:from-blue-700 hover:to-blue-800 text-white px-6 py-3 rounded-xl font-semibold shadow-lg hover:shadow-xl transition-all duration-200 transform hover:-translate-y-0.5">
              <span class="text-xl">+</span>
              <span>Buat Rencana Asuransi Baru</span>
            </VButton>
          </RouterLink>
        </div>
      </div>

      <!-- Data Table Section -->
      <div class="bg-white rounded-2xl shadow-xl overflow-hidden border border-gray-100 animate-scale-in">

        <div class="p-6">
          <VDataTable
            :data="insurancePlans.insurancePlans"
            :columns="columns"
            :page-size="10"
            show-global-filter
            :global-filter-value="searchQuery"
            @update:global-filter-value="searchQuery = $event"
            :search-action="fetchPlansWithSearch"
          />
        </div>
      </div>

    </div>
  </main>
</template>

<style scoped>
/* Animation classes */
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
