import { defineStore } from 'pinia';
import axios from 'axios';
import { toast } from 'vue-sonner';
import type { CreateSupportTicketRequest, SupportTicket } from '@/interfaces/support.interface';
import type { CommonResponseInterface } from '@/interfaces/common.response.interface';

// Interface tambahan untuk Detail & Chat
export interface TicketMessage {
    id: string;
    senderId: string;
    senderName: string; 
    messageBody: string;
    createdAt: string;
}

// Update Interface SupportProgress
export interface SupportProgress {
    id: string;
    text: string;
    role: string;
    userId: string;
    userName: string; 
    createdAt: string;
}

export interface SupportTicketDetail extends SupportTicket {
    messages: TicketMessage[];
    progressHistory: SupportProgress[];
    bookingInfo: any;
}

const baseSupportUrl = import.meta.env.VITE_API_URL + '/support-tickets';

export const useSupportStore = defineStore('support', {
    state: () => ({
        tickets: [] as SupportTicket[],
        currentTicket: null as SupportTicketDetail | null,
        externalBookings: [] as any[],
        loading: false,
        error: null as string | null,
    }),
    actions: {
        async fetchTickets() {
            this.loading = true;
            try {
                // Backend otomatis filter berdasarkan role user yang login (dari token)
                const response = await axios.get<CommonResponseInterface<SupportTicket[]>>(baseSupportUrl);
                this.tickets = response.data.data;
            } catch (error: any) {
                toast.error('Gagal memuat daftar tiket');
            } finally {
                this.loading = false;
            }
        },

        async fetchTicketDetail(id: string) {
            this.loading = true;
            this.currentTicket = null;
            try {
                const response = await axios.get<CommonResponseInterface<SupportTicketDetail>>(`${baseSupportUrl}/${id}`);
                this.currentTicket = response.data.data;
            } catch (error: any) {
                toast.error(error.response?.data?.message || 'Gagal memuat detail tiket');
            } finally {
                this.loading = false;
            }
        },

        async createTicket(payload: CreateSupportTicketRequest): Promise<boolean> {
            this.loading = true;
            try {
                await axios.post(baseSupportUrl + '/create', payload);
                toast.success('Tiket bantuan berhasil dibuat.');
                return true;
            } catch (error: any) {
                toast.error(error.response?.data?.message || 'Gagal membuat tiket');
                return false;
            } finally {
                this.loading = false;
            }
        },

        async updateTicketStatus(id: string, status: string): Promise<boolean> {
            this.loading = true;
            try {
                await axios.patch(`${baseSupportUrl}/${id}/status`, { status });
                toast.success(`Status tiket berhasil diubah menjadi ${status}`);
                await this.fetchTicketDetail(id); // Refresh detail
                return true;
            } catch (error: any) {
                toast.error(error.response?.data?.message || 'Gagal mengubah status');
                return false;
            } finally {
                this.loading = false;
            }
        },

        async fetchExternalBookings(service: string) {
            this.loading = true;
            this.externalBookings = [];

            // Mapping nama service untuk parameter backend
            let serviceParam = service;
            if (service === 'Package') serviceParam = 'Tour Package';

            try {
                // SEKARANG: Tembak ke Backend Insurance sendiri
                const response = await axios.get<CommonResponseInterface<any[]>>(
                    `${baseSupportUrl}/bookings-options`,
                    {
                        params: { serviceSource: serviceParam }
                    }
                );

                this.externalBookings = response.data.data || [];

                if (this.externalBookings.length === 0) {
                    toast.info(`Tidak ada data booking ditemukan untuk layanan ${service}`);
                }

            } catch (error) {
                console.error(error);
                this.error = error instanceof Error ? error.message : 'Unknown error';
                toast.error(`Gagal mengambil data booking.`);
                this.externalBookings = [];
            } finally {
                this.loading = false;
            }
        },

        async sendMessage(id: string, messageBody: string): Promise<boolean> {
            try {
                await axios.post(`${baseSupportUrl}/${id}/messages`, { messageBody });
                // Refresh detail untuk melihat pesan baru
                await this.fetchTicketDetail(id);
                return true;
            } catch (error: any) {
                toast.error('Gagal mengirim pesan');
                return false;
            }
        },

        async deleteTicket(id: string): Promise<boolean> {
        this.loading = true;
        try {
            await axios.delete(`${baseSupportUrl}/${id}`);
            
            this.tickets = this.tickets.filter(t => t.id !== id);
            
            toast.success('Tiket berhasil dihapus.');
            return true;
        } catch (error: any) {
            const msg = error.response?.data?.message || 'Gagal menghapus tiket';
            toast.error(msg);
            return false;
        } finally {
            this.loading = false;
        }
    },
    async addProgress(ticketId: string, text: string): Promise<boolean> {
        this.loading = true;
        try {
            // Backend hanya butuh payload { text }, role & user diambil dari Token/Session di BE
            await axios.post(`${baseSupportUrl}/${ticketId}/progress`, { text });
            
            toast.success('Progress berhasil ditambahkan.');
            
            // Refresh detail tiket agar progress baru muncul di list
            await this.fetchTicketDetail(ticketId);
            
            return true;
        } catch (error: any) {
            const msg = error.response?.data?.message || 'Gagal menambahkan progress';
            toast.error(msg);
            return false;
        } finally {
            this.loading = false;
        }
    },
    async deleteProgress(ticketId: string, progressId: string): Promise<boolean> {
        this.loading = true;
        try {
            await axios.delete(`${baseSupportUrl}/${ticketId}/progress/${progressId}`);
            
            toast.success('Progress berhasil dihapus.');
            
            // Update state lokal: Hapus progress dari list di currentTicket
            if (this.currentTicket && this.currentTicket.progressHistory) {
                this.currentTicket.progressHistory = this.currentTicket.progressHistory.filter(
                    p => p.id !== progressId
                );
            }
            
            return true;
        } catch (error: any) {
            const msg = error.response?.data?.message || 'Gagal menghapus progress';
            toast.error(msg);
            return false;
        } finally {
            this.loading = false;
        }
    },
    }
});
