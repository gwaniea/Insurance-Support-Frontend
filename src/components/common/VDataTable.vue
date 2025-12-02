<script setup lang="ts" generic="T">
import {
  useVueTable,
  getCoreRowModel,
  getPaginationRowModel,
  FlexRender,
} from '@tanstack/vue-table'
import type { ColumnDef } from '@tanstack/vue-table'
import VInput from './VInput.vue'
import VButton from './VButton.vue'

interface Props<T> {
  data: T[]
  columns: ColumnDef<T>[]
  pageSize?: number
  pageSizeOptions?: number[]
  showEntriesPerPage?: boolean
  showPagination?: boolean

  globalFilterValue?: string
  showGlobalFilter?: boolean
  searchAction?: (keyword: string) => Promise<void> | void
}
const props = withDefaults(defineProps<Props<T>>(), {
  pageSize: 10,
  pageSizeOptions: () => [5, 10, 20, 50],
  showEntriesPerPage: true,
  showPagination: true,

  globalFilterValue: '',
  showGlobalFilter: false,
  searchAction: () => {},
})


const emit = defineEmits(['update:globalFilterValue'])

const table = useVueTable<T>({
  get data() {
    return props.data
  },
  get columns() {
    return props.columns
  },
  getCoreRowModel: getCoreRowModel(),
  getPaginationRowModel: getPaginationRowModel(),
  initialState: {
    pagination: {
      pageSize: props.pageSize,
    },
  },
})

const handleSearch = () => {
  if (props.searchAction) {
    props.searchAction(props.globalFilterValue || '');
  }
}
</script>
<template>
  <div class="bg-white rounded-2xl shadow-xl overflow-hidden border border-gray-100">
    <!-- Table Controls -->
    <div class="bg-gradient-to-r from-gray-50 to-blue-50/30 border-b-2 border-gray-100">
      <div class="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 p-6">

        <!-- Entries per page -->
        <div v-if="showEntriesPerPage" class="flex items-center gap-3">
          <span class="text-sm font-semibold text-gray-700">Show</span>
          <select
            :value="table.getState().pagination.pageSize"
            @change="table.setPageSize(Number(($event.target as HTMLSelectElement).value))"
            class="border-2 border-gray-200 rounded-xl px-4 py-2.5 pr-10 text-sm font-medium appearance-none focus:outline-none focus:ring-4 focus:ring-blue-100 focus:border-blue-500 bg-white hover:border-gray-300 transition-all cursor-pointer"
            :style="{ backgroundImage: `url('data:image/svg+xml;charset=UTF-8,%3csvg xmlns=%27http://www.w3.org/2000/svg%27 viewBox=%270 0 24 24%27 fill=%27none%27 stroke=%27%23666%27 stroke-width=%272%27 stroke-linecap=%27round%27 stroke-linejoin=%27round%27%3e%3cpolyline points=%276 9 12 15 18 9%27%3e%3c/polyline%3e%3c/svg%3e')`, backgroundRepeat: 'no-repeat', backgroundPosition: 'right 0.75rem center', backgroundSize: '1.25rem' }"
          >
            <option v-for="size in pageSizeOptions" :key="size" :value="size">
              {{ size }}
            </option>
          </select>
          <span class="text-sm font-medium text-gray-600">entries</span>
        </div>

        <!-- Global Filter -->
        <div v-if="showGlobalFilter" class="w-full sm:w-96 flex gap-3">
          <div class="flex-1 relative">
            <div class="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400">
              🔍
            </div>
            <VInput
              :model-value="globalFilterValue"
              @update:model-value="emit('update:globalFilterValue', $event)"
              id="global-search"
              placeholder="Search ID, Plan Name, or Service..."
              class="pl-11"
            />
          </div>
          <VButton
            @click="handleSearch"
            type="button"
            class="px-6 bg-gradient-to-r from-blue-600 to-blue-700 hover:from-blue-700 hover:to-blue-800 text-white font-semibold shadow-md hover:shadow-lg transition-all duration-200 rounded-xl"
          >
            Search
          </VButton>
        </div>
      </div>
    </div>

    <!-- Table -->
    <div class="overflow-x-auto">
      <table class="w-full">
        <thead>
        <tr
          v-for="headerGroup in table.getHeaderGroups()"
          :key="headerGroup.id"
          class="bg-gradient-to-r from-blue-600 to-blue-700"
        >
          <th
            v-for="header in headerGroup.headers"
            :key="header.id"
            class="px-6 py-4 text-left text-xs font-bold text-white uppercase tracking-wider"
          >
            <FlexRender
              v-if="!header.isPlaceholder"
              :render="header.column.columnDef.header"
              :props="header.getContext()"
            />
          </th>
        </tr>
        </thead>
        <tbody>
        <tr
          v-for="row in table.getRowModel().rows"
          :key="row.id"
          class="border-b border-gray-100 hover:bg-blue-50/50 transition-colors duration-150"
        >
          <td
            v-for="cell in row.getVisibleCells()"
            :key="cell.id"
            :class="cell.column.id === 'actions' ? 'px-4 py-4' : 'px-6 py-4 text-sm text-gray-700'"
          >
            <FlexRender :render="cell.column.columnDef.cell" :props="cell.getContext()" />
          </td>
        </tr>
        <tr v-if="table.getRowModel().rows.length === 0">
          <td :colspan="columns.length" class="px-6 py-12 text-center">
            <div class="flex flex-col items-center gap-3">
              <span class="text-5xl">📭</span>
              <p class="text-sm font-medium text-gray-500">No data available</p>
              <p class="text-xs text-gray-400">Try adjusting your search or filters</p>
            </div>
          </td>
        </tr>
        </tbody>
      </table>
    </div>

    <!-- Pagination -->
    <div
      v-if="showPagination"
      class="flex flex-col md:flex-row items-start md:items-center justify-between gap-4 px-6 py-5 bg-gradient-to-r from-gray-50 to-blue-50/30 border-t-2 border-gray-100"
    >
      <div class="text-sm font-medium text-gray-600">
        Showing
        <span class="font-bold text-blue-600">
          {{ table.getState().pagination.pageIndex * table.getState().pagination.pageSize + 1 }}
        </span>
        to
        <span class="font-bold text-blue-600">
          {{
            Math.min(
              (table.getState().pagination.pageIndex + 1) * table.getState().pagination.pageSize,
              table.getFilteredRowModel().rows.length,
            )
          }}
        </span>
        of
        <span class="font-bold text-gray-900">{{ table.getFilteredRowModel().rows.length }}</span>
        entries
      </div>

      <div class="flex items-center gap-2">
        <button
          @click="table.setPageIndex(0)"
          :disabled="!table.getCanPreviousPage()"
          class="px-3 py-2 text-sm font-semibold border-2 border-gray-200 rounded-lg disabled:opacity-50 disabled:cursor-not-allowed hover:bg-blue-50 hover:border-blue-300 transition-all"
          title="First page"
        >
          ««
        </button>
        <button
          @click="table.previousPage()"
          :disabled="!table.getCanPreviousPage()"
          class="px-3 py-2 text-sm font-semibold border-2 border-gray-200 rounded-lg disabled:opacity-50 disabled:cursor-not-allowed hover:bg-blue-50 hover:border-blue-300 transition-all"
          title="Previous page"
        >
          ‹
        </button>
        <span class="px-4 py-2 text-sm font-bold text-gray-700 bg-white border-2 border-blue-500 rounded-lg">
          Page {{ table.getState().pagination.pageIndex + 1 }} of {{ table.getPageCount() }}
        </span>
        <button
          @click="table.nextPage()"
          :disabled="!table.getCanNextPage()"
          class="px-3 py-2 text-sm font-semibold border-2 border-gray-200 rounded-lg disabled:opacity-50 disabled:cursor-not-allowed hover:bg-blue-50 hover:border-blue-300 transition-all"
          title="Next page"
        >
          ›
        </button>
        <button
          @click="table.setPageIndex(table.getPageCount() - 1)"
          :disabled="!table.getCanNextPage()"
          class="px-3 py-2 text-sm font-semibold border-2 border-gray-200 rounded-lg disabled:opacity-50 disabled:cursor-not-allowed hover:bg-blue-50 hover:border-blue-300 transition-all"
          title="Last page"
        >
          »»
        </button>
      </div>
    </div>
  </div>
</template>
