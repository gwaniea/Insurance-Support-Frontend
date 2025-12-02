<script setup lang="ts">
import { useClaimStore } from "@/stores/claim/claim.store.ts";
import { useInsurancePlanStore } from "@/stores/insuranceplan/insuranceplan.store.ts";
import { h, onMounted, ref, resolveComponent, computed } from "vue";
import type { ColumnDef } from "@tanstack/vue-table";
import type { Claim } from "@/interfaces/claim.interface.ts";
import VButton from "@/components/common/VButton.vue";
import VDataTable from "@/components/common/VDataTable.vue";
import VInput from "@/components/common/VInput.vue";
import VSelect from "@/components/common/VSelect.vue";

const claimsStore = useClaimStore();
const insurancePlanStore = useInsurancePlanStore();

const searchQuery = ref('');
const statusQuery = ref('');
const insurancePlanIdQuery = ref('');

const handleSearch = () => {
  claimsStore.fetchClaims(
    searchQuery.value,
    statusQuery.value,
    insurancePlanIdQuery.value
  );
};

const columns: ColumnDef<Claim>[] = [
  {
    accessorKey: 'id',
    header: 'Claim ID',
    cell: (info) => info.getValue(),
  },
  {
    accessorKey: 'orderedPlanId',
    header: 'Ordered Plan ID',
    cell: (info) => info.getValue(),
  },
  {
    accessorKey: 'planName',
    header: 'Plan Name',
    cell: (info) => info.getValue(),
  },
  {
    accessorKey: 'daysSinceClaimed',
    header: 'Days Since Claimed',
    cell: (info) => {
      const value = info.getValue() as number | null;
      if (value === null) {
        return '-';
      }
      return value + ' days';
    }
  },
  {
    accessorKey: 'status',
    header: 'Status',
    cell: (info) => info.getValue(),
  },
  {
    id: 'process',
    header: 'Actions',
    cell: (info) => {
      if(info.row.original.status !== 'Waiting for Review') {
        return h('span', { class: 'text-gray-400' });
      }
      const claim = info.row.original
      const RouterLink = resolveComponent('RouterLink')
      return h('div', { class: 'flex gap-2 w-full' }, [
          h(
            RouterLink,
            { to: `/claims/${claim.id}/process`, class: 'flex-1'},
            {
              default: () =>
                h(VButton,
                  { class: 'w-auto px-4 bg-blue-500 hover:bg-blue-600 text-white' },
                  { default: () => 'Process' },
                ),
            },
          ),
        ]
      )
    }
  }
]

onMounted(async()=> {
  handleSearch();
  insurancePlanStore.fetchInsurancePlans();
})
</script>

<template>
  <main class="min-h-screen pt-20 pb-12 bg-gradient-to-br from-gray-50 via-blue-50 to-gray-50">
    <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">

      <div class="mb-8 animate-fade-in">
        <div>
          <h1 class="text-4xl font-extrabold text-gray-900 mb-2">
            Daftar Claim
          </h1>
          <p class="text-lg text-gray-600">
            Kelola dan lihat semua claim yang tersedia
          </p>
        </div>
      </div>

      <div class="mb-8 bg-white rounded-2xl shadow-xl p-6 border border-gray-100 animate-scale-in">
        <h2 class="text-lg font-semibold text-gray-800 mb-4">Filters</h2>

        <div class="grid grid-cols-1 md:grid-cols-3 gap-6">

          <VInput
            id="searchFilter"
            label="Filter by Keyword"
            v-model="searchQuery"
            placeholder="Search ID, Plan Name..."
          />

          <VSelect
            id="statusFilter"
            label="Filter by Status"
            v-model="statusQuery"
          >
            <option value="">All Status</option>
            <option value="Waiting for Review">Waiting for Review</option>
            <option value="Accepted">Accepted</option>
            <option value="Rejected">Rejected</option>
          </VSelect>

          <VSelect
            id="planFilter"
            label="Filter by Insurance Plan"
            v-model="insurancePlanIdQuery"
          >
            <option value="">All Insurance Plans</option>
            <option
              v-for="plan in insurancePlanStore.insurancePlans"
              :key="plan.id"
              :value="plan.id"
            >
              {{ plan.planName }} ({{ plan.id }})
            </option>
          </VSelect>
        </div>

        <div class="flex justify-end mt-6">
          <VButton
            @click="handleSearch"
            class="w-auto px-8 py-2.5 bg-blue-600 hover:bg-blue-700 text-white rounded-lg"
          >
            Search
          </VButton>
        </div>
      </div>

      <div class="bg-white rounded-2xl shadow-xl overflow-hidden border border-gray-100 animate-scale-in">
        <div class="p-6">
          <VDataTable
            :data="claimsStore.claims"
            :columns="columns"
            :page-size="10"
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
