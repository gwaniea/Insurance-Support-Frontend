<script setup lang="ts">
import { onMounted, h, resolveComponent, ref } from 'vue'
import { useSupportStore } from '@/stores/support/support.store'
import { useAuthStore } from '@/stores/auth/auth.store'
import VDataTable from '@/components/common/VDataTable.vue'
import VButton from '@/components/common/VButton.vue'
import VConfirmationModal from '@/components/insuranceplan/VConfirmationModal.vue' // Reuse modal yang sudah ada
import { format } from 'date-fns'
import type { ColumnDef } from '@tanstack/vue-table'

const supportStore = useSupportStore()
const authStore = useAuthStore()

// State untuk Modal Delete
const showDeleteModal = ref(false)
const ticketToDelete = ref<{ id: string, subject: string } | null>(null)

// Fungsi pembuka modal (dipanggil dari tombol di tabel)
const openDeleteModal = (ticket: any) => {
    ticketToDelete.value = ticket
    showDeleteModal.value = true
}

// Fungsi konfirmasi delete
const confirmDelete = async () => {
    if (ticketToDelete.value) {
        await supportStore.deleteTicket(ticketToDelete.value.id)
        showDeleteModal.value = false
        ticketToDelete.value = null
    }
}

const columns: ColumnDef<any>[] = [
  { accessorKey: 'id', header: 'Ticket ID', cell: info => {
        const raw = info.getValue();
        const str = typeof raw === 'string' ? raw : String(raw ?? '');
        return str.length ? (str.substring(0, 8) + (str.length > 8 ? '...' : '')) : '';
      } },
  { accessorKey: 'subject', header: 'Subject' },
  {
    accessorKey: 'status',
    header: 'Status',
    cell: info => {
        const status = info.getValue() as string;
        const colorClass = status === 'Open' ? 'text-blue-600 bg-blue-100' :
                           status === 'In Progress' ? 'text-orange-600 bg-orange-100' :
                           'text-green-600 bg-green-100';
        return h('span', { class: `px-2 py-1 rounded-full text-xs font-bold ${colorClass}` }, status);
    }
  },
  { accessorKey: 'externalServiceSource', header: 'Service Source' },
  { accessorKey: 'externalBookingId', header: 'Booking Ref' },
  {
    accessorKey: 'createdAt',
    header: 'Created At',
    cell: info => format(new Date(info.getValue() as string), 'dd MMM yyyy HH:mm')
  },
  {
    id: 'actions',
    header: 'Action',
    cell: ({ row }) => {
      const ticket = row.original
      const RouterLink = resolveComponent('RouterLink')
      
      // Tombol View Detail (Selalu ada)
      const viewBtn = h(RouterLink, { to: `/support-tickets/${ticket.id}` }, () =>
        h(VButton, { class: 'bg-blue-600 hover:bg-blue-700 text-white text-xs px-3 py-1' }, () => 'View')
      )

      // Tombol Delete (Hanya jika status 'Open')
      // Validasi Role (Superadmin & Customer) sudah dihandle backend, 
      // tapi di frontend kita bisa hide tombolnya jika bukan pemilik/admin biar rapi.
      // Namun sesuai requirement "Tombol Delete Ticket tersedia... Hanya tiket berstatus Open",
      // kita filter based on status saja di sini.
      let deleteBtn = null
      if (ticket.status === 'Open') {
          deleteBtn = h(VButton, { 
              class: 'bg-red-100 hover:bg-red-200 text-red-600 text-xs px-3 py-1',
              onClick: () => openDeleteModal(ticket)
          }, () => 'Delete')
      }

      return h('div', { class: 'flex gap-2' }, [viewBtn, deleteBtn])
    }
  }
]

onMounted(() => {
  supportStore.fetchTickets()
})
</script>

<template>
  <main class="min-h-screen pt-24 pb-12 bg-gray-50">
    <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
      <div class="flex justify-between items-center mb-6">
        <div>
           <h1 class="text-3xl font-bold text-gray-900">Support Tickets</h1>
           <p class="text-gray-600">Kelola dan pantau tiket bantuan Anda.</p>
        </div>

        <RouterLink v-if="authStore.user?.role === 'Customer'" to="/support/create">
            <VButton class="bg-blue-600 text-white hover:bg-blue-700">+ Buat Tiket</VButton>
        </RouterLink>
      </div>

      <VDataTable :data="supportStore.tickets" :columns="columns" :loading="supportStore.loading" />

      <VConfirmationModal
        :open="showDeleteModal"
        @update:open="showDeleteModal = $event"
        @confirm="confirmDelete"
        title="Hapus Tiket"
        :message="`Apakah Anda yakin ingin menghapus tiket '${ticketToDelete?.subject}'? Tindakan ini tidak dapat dibatalkan.`"
        confirm-label="Ya, Hapus"
        cancel-label="Batal"
        :is-danger="true"
      />
    </div>
  </main>
</template>