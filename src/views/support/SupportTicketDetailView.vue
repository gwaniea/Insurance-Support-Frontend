<script setup lang="ts">
import { onMounted, ref, computed, nextTick, watch } from 'vue';
import { useRoute } from 'vue-router';
import { useSupportStore } from '@/stores/support/support.store';
import { useAuthStore } from '@/stores/auth/auth.store';
import VButton from '@/components/common/VButton.vue';
import VModal from '@/components/common/VModal.vue';
import VTextArea from '@/components/common/VTextArea.vue';
import { format } from 'date-fns';
import { id as localeID } from 'date-fns/locale';

const route = useRoute();
const supportStore = useSupportStore();
const authStore = useAuthStore();
const ticketId = route.params.id as string;

// State Form & Modal
const messageInput = ref('');
const isStatusModalOpen = ref(false);
const isProgressModalOpen = ref(false); 
const isDeleteProgressModalOpen = ref(false); 
const newStatus = ref('');
const progressInput = ref(''); 
const progressToDelete = ref<string | null>(null);

// State UI
const activeTab = ref<'info' | 'messages'>('info'); // Default tab
const chatContainer = ref<HTMLElement | null>(null); // Ref untuk auto-scroll

const ticket = computed(() => supportStore.currentTicket);
const userRole = computed(() => authStore.user?.role || '');
const currentUserId = computed(() => authStore.user?.id || '');
const isCustomer = computed(() => userRole.value === 'Customer');
const bookingInfo = computed(() => ticket.value?.bookingInfo || {});

// Logic Permission Add Progress
const canAddProgress = computed(() => {
    if (!ticket.value) return false;
    const role = userRole.value;
    const source = ticket.value.externalServiceSource;

    if (role === 'Superadmin') return true;
    if (role === 'Customer') return false;

    // Cek kecocokan Role Vendor dengan Service Source
    if (source === 'Accommodation' && role === 'AccomodationOwner') return true;
    if (source === 'Flight' && role === 'FlightAirline') return true;
    if ((source === 'Rentals' || source === 'Vehicle Rental') && role === 'RentalVendor') return true;
    if ((source === 'Package' || source === 'Tour Package') && role === 'TourPackageVendor') return true;
    if (source === 'Insurance' && role === 'InsuranceProvider') return true;

    return false;
});

// UPDATE: Logic Permission Delete Progress
const canDeleteProgress = (progressUserId: string) => {
    // 1. Tidak bisa hapus jika tiket sudah closed
    if (ticket.value?.status === 'Closed') return false;
    
    // 2. Hanya pembuat progress yang bisa menghapus
    if (progressUserId !== currentUserId.value) return false;

    // 3. User harus memiliki Role yang sah (Superadmin atau Vendor Terkait)
    // Customer tidak boleh menghapus progress meskipun itu miliknya (progress awal).
    // Kita gunakan nilai canAddProgress karena logic validasi role-nya sama.
    return canAddProgress.value;
};

// Formatters
const formatDate = (date: string) => {
  if (!date) return '-';
  return format(new Date(date), 'd MMM yyyy, HH:mm', { locale: localeID });
};

const formatCurrency = (val: number) => new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR' }).format(val);

const getStatusBadgeClass = (status: string) => {
    switch (status) {
        case 'Open': return 'bg-blue-100 text-blue-700 border-blue-200';
        case 'In Progress': return 'bg-orange-100 text-orange-700 border-orange-200';
        case 'Closed': return 'bg-green-100 text-green-700 border-green-200';
        default: return 'bg-gray-100 text-gray-700';
    }
};

onMounted(() => {
  supportStore.fetchTicketDetail(ticketId);
});

// Auto-scroll ke bawah chat saat tab Messages dibuka atau pesan bertambah
const scrollToBottom = () => {
    nextTick(() => {
        if (chatContainer.value) {
            chatContainer.value.scrollTop = chatContainer.value.scrollHeight;
        }
    });
};

watch(activeTab, (val) => {
    if (val === 'messages') scrollToBottom();
});

watch(() => ticket.value?.messages.length, () => {
    if (activeTab.value === 'messages') scrollToBottom();
});

// Actions
const handleSendMessage = async () => {
  if (!messageInput.value.trim()) return;
  const success = await supportStore.sendMessage(ticketId, messageInput.value);
  if (success) {
      messageInput.value = ''; // Clear input
      scrollToBottom();
  }
};

const handleAddProgress = async () => {
    if (!progressInput.value.trim()) return;
    const success = await supportStore.addProgress(ticketId, progressInput.value);
    if (success) {
        progressInput.value = '';
        isProgressModalOpen.value = false;
    }
};

const confirmDeleteProgress = (id: string) => {
    progressToDelete.value = id;
    isDeleteProgressModalOpen.value = true;
};

const handleDeleteProgress = async () => {
    if (!progressToDelete.value) return;
    await supportStore.deleteProgress(ticketId, progressToDelete.value);
    isDeleteProgressModalOpen.value = false;
    progressToDelete.value = null;
};

const openStatusModal = (status: string) => {
    newStatus.value = status;
    isStatusModalOpen.value = true;
};

const confirmUpdateStatus = async () => {
    await supportStore.updateTicketStatus(ticketId, newStatus.value);
    isStatusModalOpen.value = false;
};
</script>

<template>
  <main class="min-h-screen pt-24 pb-12 bg-gray-50" v-if="ticket">
    <div class="max-w-7xl mx-auto px-4 grid grid-cols-1 lg:grid-cols-3 gap-6">

      <div class="lg:col-span-2 flex flex-col gap-6">
        
        <div class="bg-white p-6 rounded-2xl shadow-sm border border-gray-200">
            <div class="flex justify-between items-start">
                <div>
                    <div class="flex items-center gap-3 mb-2">
                        <span class="text-xs font-bold text-gray-500 uppercase tracking-wide">Ticket ID: {{ ticket.id.substring(0,8) }}...</span>
                        <span class="text-xs text-gray-400">|</span>
                        <span class="text-xs font-bold text-gray-500">{{ formatDate(ticket.createdAt) }}</span>
                    </div>
                    <h1 class="text-2xl font-bold text-gray-900 leading-tight">{{ ticket.subject }}</h1>
                    
                    <div class="mt-4 flex flex-wrap gap-2">
                         <span class="px-3 py-1 bg-gray-100 border border-gray-200 text-gray-700 rounded-full text-xs font-semibold">
                            Source: {{ ticket.externalServiceSource }}
                         </span>
                         <span :class="getStatusBadgeClass(ticket.status)" class="px-3 py-1 border rounded-full text-xs font-semibold">
                            {{ ticket.status }}
                         </span>
                    </div>
                </div>

                <div v-if="!isCustomer && ticket.status !== 'Closed'" class="flex flex-col gap-2">
                    <p class="text-xs text-gray-400 text-right mb-1">Update Status</p>
                    <div class="flex gap-2">
                        <VButton v-if="ticket.status === 'Open'" @click="openStatusModal('In Progress')" class="bg-orange-500 text-white hover:bg-orange-600 text-xs px-3 py-2 rounded-lg shadow-sm">
                            Mark In Progress
                        </VButton>
                        <VButton @click="openStatusModal('Closed')" class="bg-green-600 text-white hover:bg-green-700 text-xs px-3 py-2 rounded-lg shadow-sm">
                            Mark Closed
                        </VButton>
                    </div>
                </div>
            </div>
        </div>

        <div class="flex border-b border-gray-200 bg-white rounded-t-2xl shadow-sm px-6 pt-2">
            <button 
                @click="activeTab = 'info'" 
                :class="activeTab === 'info' ? 'border-blue-600 text-blue-600' : 'border-transparent text-gray-500 hover:text-gray-700'"
                class="px-6 py-3 font-semibold text-sm border-b-2 transition-all">
                ℹ️ Ticket Info
            </button>
            <button 
                @click="activeTab = 'messages'" 
                :class="activeTab === 'messages' ? 'border-blue-600 text-blue-600' : 'border-transparent text-gray-500 hover:text-gray-700'"
                class="px-6 py-3 font-semibold text-sm border-b-2 transition-all flex items-center gap-2">
                💬 Discussion / Messages
                <span class="bg-gray-100 text-gray-600 text-xs px-2 py-0.5 rounded-full">{{ ticket.messages.length }}</span>
            </button>
        </div>

        <div v-if="activeTab === 'info'" class="bg-white p-6 rounded-b-2xl shadow-sm border border-gray-200 border-t-0 relative overflow-hidden animate-fade-in">
             <div class="absolute top-0 right-0 p-4 opacity-10 text-6xl">🧾</div>
            <h2 class="text-lg font-bold text-gray-800 mb-4 border-b pb-2 flex items-center gap-2">
                <span>Booking Information</span>
                <span class="text-xs font-mono font-normal text-gray-500 bg-gray-100 border px-2 py-0.5 rounded">Ref: {{ ticket.externalBookingId }}</span>
            </h2>

            <div v-if="typeof bookingInfo === 'string'" class="p-4 bg-red-50 text-red-600 rounded-lg text-sm italic border border-red-100 flex items-center gap-2">
                ⚠️ <span>{{ bookingInfo }}</span>
            </div>

            <div v-else-if="ticket.externalServiceSource === 'Accommodation'" class="bg-gray-50 rounded-xl p-5 border border-gray-100">
                <div class="mb-4">
                    <label class="text-[10px] font-bold text-gray-400 uppercase tracking-wider">Property Name</label>
                    <p class="text-xl font-bold text-gray-800 leading-tight">{{ bookingInfo.propertyName }}</p>
                </div>
                <div class="grid grid-cols-2 md:grid-cols-3 gap-6">
                    <div>
                        <label class="text-xs font-semibold text-gray-500 uppercase">Room Type</label>
                        <p class="font-medium text-gray-900 mt-1">{{ bookingInfo.roomName }}</p>
                    </div>
                    <div>
                        <label class="text-xs font-semibold text-gray-500 uppercase">Check-in Date</label>
                        <p class="font-medium text-gray-900 mt-1">{{ formatDate(bookingInfo.checkinDate) }}</p>
                    </div>
                    <div>
                        <label class="text-xs font-semibold text-gray-500 uppercase">Total Price</label>
                        <p class="text-blue-600 font-bold text-lg mt-1">{{ formatCurrency(bookingInfo.totalPrice) }}</p>
                    </div>
                </div>
            </div>

            <div v-else-if="ticket.externalServiceSource === 'Flight'" class="bg-gray-50 rounded-xl p-5 border border-gray-100">
                <div class="mb-4 flex justify-between items-start">
                    <div>
                        <label class="text-[10px] font-bold text-gray-400 uppercase tracking-wider">Route</label>
                        <p class="text-xl font-bold text-gray-800 leading-tight">{{ bookingInfo.route }}</p>
                    </div>
                    <span :class="bookingInfo.status === 1 ? 'text-green-700 bg-green-100 border-green-200' : 'text-gray-600 bg-gray-100 border-gray-200'" class="px-2.5 py-1 rounded-md text-xs font-bold border">
                        {{ bookingInfo.status === 1 ? 'CONFIRMED' : 'PENDING' }}
                    </span>
                </div>
                <div class="grid grid-cols-2 gap-6">
                    <div>
                        <label class="text-xs font-semibold text-gray-500 uppercase">Flight Number</label>
                        <p class="font-mono font-bold text-gray-900 mt-1 bg-white px-2 py-1 rounded border inline-block">{{ bookingInfo.flightNumber }}</p>
                    </div>
                </div>
            </div>

            <div v-else-if="ticket.externalServiceSource === 'Rentals' || ticket.externalServiceSource === 'Vehicle Rental'" class="bg-gray-50 rounded-xl p-5 border border-gray-100">
                <div class="mb-4">
                    <label class="text-[10px] font-bold text-gray-400 uppercase tracking-wider">Vehicle Model</label>
                    <p class="text-xl font-bold text-gray-800 leading-tight">{{ bookingInfo.vehicle?.model }}</p>
                </div>
                <div class="grid grid-cols-1 md:grid-cols-3 gap-6">
                    <div>
                        <label class="text-xs font-semibold text-gray-500 uppercase">Pick Up Location</label>
                        <p class="font-medium text-gray-900 mt-1">{{ bookingInfo.pickUpLocation }}</p>
                    </div>
                    <div>
                        <label class="text-xs font-semibold text-gray-500 uppercase">Pick Up Time</label>
                        <p class="font-medium text-gray-900 mt-1">{{ formatDate(bookingInfo.pickUpTime) }}</p>
                    </div>
                    <div>
                        <label class="text-xs font-semibold text-gray-500 uppercase">Total Price</label>
                        <p class="text-blue-600 font-bold text-lg mt-1">{{ formatCurrency(bookingInfo.totalPrice) }}</p>
                    </div>
                </div>
            </div>

            <div v-else-if="ticket.externalServiceSource === 'Package' || ticket.externalServiceSource === 'Tour Package'" class="bg-gray-50 rounded-xl p-5 border border-gray-100">
                <div class="mb-4">
                    <label class="text-[10px] font-bold text-gray-400 uppercase tracking-wider">Package Name</label>
                    <p class="text-xl font-bold text-gray-800 leading-tight">{{ bookingInfo.packageName }}</p>
                </div>
                <div class="grid grid-cols-2 md:grid-cols-3 gap-6">
                    <div>
                        <label class="text-xs font-semibold text-gray-500 uppercase">Status</label>
                        <div class="mt-1">
                            <span :class="bookingInfo.status === 'Fulfilled' || bookingInfo.status === 'Processed' 
                                    ? 'text-green-700 bg-green-100 border-green-200' 
                                    : 'text-orange-700 bg-orange-100 border-orange-200'"
                                class="px-2.5 py-1 rounded-md text-xs font-bold border inline-block">
                                {{ bookingInfo.status || 'N/A' }}
                            </span>
                        </div>
                    </div>
                    <div>
                        <label class="text-xs font-semibold text-gray-500 uppercase">Quota</label>
                        <p class="font-medium text-gray-900 mt-1">{{ bookingInfo.quota }} Pax</p>
                    </div>
                    <div>
                        <label class="text-xs font-semibold text-gray-500 uppercase">Price</label>
                        <p class="text-blue-600 font-bold text-lg mt-1">{{ formatCurrency(bookingInfo.price) }}</p>
                    </div>
                </div>
            </div>

            <div v-else-if="ticket.externalServiceSource === 'Insurance'" class="bg-gray-50 rounded-xl p-5 border border-gray-100">
                <div class="mb-4">
                    <label class="text-[10px] font-bold text-gray-400 uppercase tracking-wider">Target Service</label>
                    <p class="text-xl font-bold text-blue-600 leading-tight">{{ bookingInfo.service }}</p>
                </div>
                <div class="grid grid-cols-1 md:grid-cols-3 gap-6">
                    <div>
                        <label class="text-xs font-semibold text-gray-500 uppercase">Total Plans</label>
                        <p class="font-medium text-gray-900 mt-1">{{ bookingInfo.plansAmount }} Plan(s)</p>
                    </div>
                    <div>
                        <label class="text-xs font-semibold text-gray-500 uppercase">Policy Status</label>
                        <p class="font-medium text-gray-900 mt-1 inline-block px-2 py-0.5 bg-white border rounded shadow-sm">{{ bookingInfo.status }}</p>
                    </div>
                    <div>
                        <label class="text-xs font-semibold text-gray-500 uppercase">Total Coverage</label>
                        <p class="text-green-600 font-bold text-lg mt-1">{{ formatCurrency(bookingInfo.totalCoverage) }}</p>
                    </div>
                </div>
            </div>
        </div>

        <div v-if="activeTab === 'messages'" class="bg-white rounded-b-2xl shadow-sm border border-gray-200 border-t-0 flex flex-col h-[600px] animate-fade-in">
            
            <div ref="chatContainer" class="flex-1 overflow-y-auto p-6 space-y-6 bg-slate-50">
                <div v-if="ticket.messages.length === 0" class="flex flex-col items-center justify-center h-full text-gray-400">
                    <span class="text-6xl mb-4">📨</span>
                    <p class="font-medium">Belum ada percakapan</p>
                    <p class="text-xs">Mulai diskusi dengan menulis pesan di bawah.</p>
                </div>

                <div v-for="msg in ticket.messages" :key="msg.id"
                     class="flex flex-col w-full"
                     :class="msg.senderId === authStore.user?.id ? 'items-end' : 'items-start'">
                    
                    <div class="flex flex-col max-w-[80%]" :class="msg.senderId === authStore.user?.id ? 'items-end' : 'items-start'">
                        
                        <span class="text-[11px] text-gray-500 mb-1 px-1 font-medium flex gap-2">
                            <span>{{ msg.senderId === authStore.user?.id ? 'You' : (msg.senderName || msg.senderId) }}</span>
                            <span class="text-gray-400 font-normal">• {{ formatDate(msg.createdAt) }}</span>
                        </span>

                        <div :class="['px-5 py-3 rounded-2xl shadow-sm text-sm leading-relaxed whitespace-pre-wrap', 
                            msg.senderId === authStore.user?.id 
                            ? 'bg-blue-600 text-white rounded-br-none' 
                            : 'bg-white border border-gray-200 text-gray-800 rounded-bl-none']">
                            {{ msg.messageBody }}
                        </div>
                    </div>
                </div>
            </div>

            <div class="p-4 bg-white border-t border-gray-200">
                <form v-if="ticket.status !== 'Closed'" @submit.prevent="handleSendMessage" class="flex gap-3">
                    <input 
                        v-model="messageInput" 
                        type="text"
                        placeholder="Ketik pesan Anda..." 
                        class="flex-1 bg-gray-50 border border-gray-300 rounded-xl px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 transition-all" 
                    />
                    <button 
                        type="submit"
                        :disabled="supportStore.loading || !messageInput.trim()"
                        class="bg-blue-600 hover:bg-blue-700 disabled:bg-gray-300 text-white px-6 py-2 rounded-xl font-bold transition-all flex items-center justify-center shadow-md">
                        <span>Kirim ➤</span>
                    </button>
                </form>
                <div v-else class="flex items-center justify-center gap-2 p-3 bg-gray-100 rounded-xl text-sm text-gray-500 border border-gray-200">
                    🔒 Tiket ini sudah ditutup. Anda tidak dapat mengirim pesan lagi.
                </div>
            </div>
        </div>

      </div>

      <div class="lg:col-span-1">
          <div class="bg-white p-6 rounded-2xl shadow-sm border border-gray-200 sticky top-24">
             <div class="flex justify-between items-center mb-6 border-b pb-4">
                 <div class="flex items-center gap-2">
                     <span class="text-xl">⏱️</span>
                     <h2 class="text-lg font-bold text-gray-800">Timeline</h2>
                 </div>
                 
                 <VButton 
                    v-if="canAddProgress && ticket.status !== 'Closed'" 
                    @click="isProgressModalOpen = true" 
                    class="bg-blue-50 text-blue-600 hover:bg-blue-100 text-xs px-3 py-1.5 border border-blue-200">
                    + Add Progress
                 </VButton>
             </div>
             
             <div class="space-y-8 relative border-l-2 border-gray-100 ml-3 pl-8 pb-2">
                <div v-for="(prog, index) in ticket.progressHistory" :key="prog.id" class="relative group">
                    <div class="absolute -left-[39px] top-1 w-5 h-5 rounded-full border-4 border-white shadow-sm z-10 transition-colors duration-300"
                         :class="index === 0 ? 'bg-blue-600 ring-2 ring-blue-100' : 'bg-gray-300'">
                    </div>

                    <div class="flex flex-col gap-1 w-full">
                        <div class="flex justify-between items-start">
                            <span class="text-xs font-bold text-gray-400">{{ formatDate(prog.createdAt) }}</span>
                            
                            <button 
                                v-if="canDeleteProgress(prog.userId)"
                                @click="confirmDeleteProgress(prog.id)"
                                class="text-gray-300 hover:text-red-500 transition-colors duration-200 p-1 rounded-full hover:bg-red-50"
                                title="Hapus Progress">
                                <svg xmlns="http://www.w3.org/2000/svg" class="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                                </svg>
                            </button>
                        </div>
                        
                        <p class="text-sm font-medium text-gray-800 leading-snug pr-4">
                            {{ prog.text }}
                        </p>

                        <div class="flex flex-wrap items-center gap-2 mt-2">
                            <span class="text-[10px] uppercase font-bold px-2 py-0.5 rounded bg-blue-50 text-blue-600 border border-blue-100">
                                {{ prog.role }}
                            </span>
                            <span class="text-[10px] text-gray-500 bg-gray-100 px-2 py-0.5 rounded border border-gray-200 truncate max-w-[150px]" :title="prog.userId">
                                👤 {{ prog.userName || prog.userId }}
                            </span>
                        </div>
                    </div>
                </div>
                
                <div v-if="ticket.progressHistory.length === 0" class="text-sm text-gray-400 italic">
                    Belum ada progress tercatat.
                </div>
             </div>
          </div>
      </div>
    </div>

    <VModal :open="isStatusModalOpen" @close="isStatusModalOpen = false">
        <div class="p-6 text-center">
            <div class="w-16 h-16 bg-blue-50 text-blue-600 rounded-full flex items-center justify-center mx-auto mb-4 text-3xl">?</div>
            <h3 class="text-xl font-bold mb-2 text-gray-900">Konfirmasi Update Status</h3>
            <p class="text-gray-600 mb-6">
                Anda yakin ingin mengubah status tiket ini menjadi <span class="font-bold text-blue-600">{{ newStatus }}</span>?
            </p>
            <div class="flex justify-center gap-3">
                <VButton @click="isStatusModalOpen = false" class="bg-gray-200 hover:bg-gray-300 text-gray-800 px-6">Batal</VButton>
                <VButton @click="confirmUpdateStatus" class="bg-blue-600 hover:bg-blue-700 text-white px-6 shadow-lg">Ya, Ubah</VButton>
            </div>
        </div>
    </VModal>

    <VModal :open="isProgressModalOpen" @close="isProgressModalOpen = false">
        <div class="p-6">
            <h3 class="text-xl font-bold mb-4 text-gray-900">Add Ticket Progress</h3>
            <div class="mb-4">
                <VTextArea
                    id="progressText"
                    label="Progress Description"
                    v-model="progressInput"
                    placeholder="Describe what action has been taken..."
                    required
                />
            </div>
            <div class="flex justify-end gap-3 mt-6">
                <VButton @click="isProgressModalOpen = false" class="bg-gray-200 hover:bg-gray-300 text-gray-800">Cancel</VButton>
                <VButton 
                    @click="handleAddProgress" 
                    :disabled="supportStore.loading || !progressInput.trim()"
                    class="bg-blue-600 hover:bg-blue-700 text-white shadow-lg">
                    {{ supportStore.loading ? 'Saving...' : 'Add Progress' }}
                </VButton>
            </div>
        </div>
    </VModal>

    <VModal :open="isDeleteProgressModalOpen" @close="isDeleteProgressModalOpen = false">
        <div class="p-6 text-center">
            <div class="w-16 h-16 bg-red-50 text-red-600 rounded-full flex items-center justify-center mx-auto mb-4 text-3xl">🗑️</div>
            <h3 class="text-xl font-bold mb-2 text-gray-900">Hapus Progress?</h3>
            <p class="text-gray-600 mb-6">
                Anda yakin ingin menghapus item progress ini? Tindakan ini tidak dapat dibatalkan.
            </p>
            <div class="flex justify-center gap-3">
                <VButton @click="isDeleteProgressModalOpen = false" class="bg-gray-200 hover:bg-gray-300 text-gray-800 px-6">Batal</VButton>
                <VButton @click="handleDeleteProgress" class="bg-red-600 hover:bg-red-700 text-white px-6 shadow-lg">Ya, Hapus</VButton>
            </div>
        </div>
    </VModal>

  </main>
</template>

<style scoped>
.animate-fade-in {
  animation: fadeIn 0.3s ease-out;
}

@keyframes fadeIn {
  from { opacity: 0; transform: translateY(5px); }
  to { opacity: 1; transform: translateY(0); }
}

/* Custom Scrollbar for Chat */
.overflow-y-auto::-webkit-scrollbar { width: 6px; }
.overflow-y-auto::-webkit-scrollbar-track { background: #f1f5f9; }
.overflow-y-auto::-webkit-scrollbar-thumb { background: #cbd5e1; border-radius: 10px; }
.overflow-y-auto::-webkit-scrollbar-thumb:hover { background: #94a3b8; }
</style>