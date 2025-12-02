import { defineStore } from 'pinia'
import axios from 'axios'
import { toast } from 'vue-sonner'
import type { CommonResponseInterface } from '@/interfaces/common.response.interface'
import type { OrderedPlan } from '@/interfaces/orderedplan.interface'
import type { Claim } from '@/interfaces/claim.interface'
import { useAuthStore } from '@/stores/auth/auth.store' //

const baseOrderedPlanUrl = import.meta.env.VITE_API_URL + '/orderedplans'
const baseClaimUrl = import.meta.env.VITE_API_URL + '/claims'

export const useOrderedPlanStore = defineStore('orderedplan', {
  state: () => ({
    currentOrderedPlan: null as OrderedPlan | null,
    currentClaims: [] as Claim[],
    loading: false,
    error: null as string | null
  }),

  actions: {
    async fetchOrderedPlanDetails(orderedPlanId: string) {
      const authStore = useAuthStore()

      this.loading = true
      this.error = null
      this.currentOrderedPlan = null
      this.currentClaims = []

      try {
        const planResponse = await axios.get<CommonResponseInterface<OrderedPlan>>(
          `${baseOrderedPlanUrl}/${orderedPlanId}`
        )
        this.currentOrderedPlan = planResponse.data.data

        let claimsUrl = baseClaimUrl;
        let requestConfig = {};

        if (authStore.user?.role === 'Customer') {
            claimsUrl = `${baseClaimUrl}/customer/${orderedPlanId}`;
        } else {
            requestConfig = {
                params: { search: orderedPlanId }
            };
        }

        const claimsResponse = await axios.get<CommonResponseInterface<Claim[]>>(
            claimsUrl,
            requestConfig
        )

        this.currentClaims = claimsResponse.data.data
        toast.success('Detail ordered plan berhasil dimuat.')
        return true;

      } catch (error: any) {
        this.error = error instanceof Error ? error.message : 'Unknown error'

        // Penanganan Error Khusus (Misal 500 karena SecurityException di Backend)
        if (axios.isAxiosError(error)) {
            if (error.response?.status === 500 || error.response?.status === 403) {
                toast.error('Anda tidak memiliki akses ke data klaim ini (ID tidak cocok).');
            } else {
                toast.error(`Gagal memuat data: ${error.response?.data?.message || this.error}`);
            }
        } else {
            toast.error(`Terjadi kesalahan sistem: ${this.error}`);
        }
        return false
      } finally {
        this.loading = false
      }
    }
  }
})
