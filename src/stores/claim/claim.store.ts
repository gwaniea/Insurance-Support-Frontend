import type {Claim, CreateClaimRequest} from '@/interfaces/claim.interface.ts';
import { defineStore } from 'pinia';
import axios from "axios";
import { toast } from 'vue-sonner';
import type { CommonResponseInterface } from '@/interfaces/common.response.interface';
import type { ClaimAcceptRequest, ClaimRejectRequest } from '@/interfaces/claim.interface';

const basePostUrl = import.meta.env.VITE_API_URL + '/claims';

export const useClaimStore = defineStore('claim', {
    state: () => ({
        claims: [] as Claim[],
      currentClaim: null as Claim | null,
        loading: false,
        error: null as string | null,
    }),
    actions: {
        async fetchClaims(search?: string, status?: string, insurancePlanId?: string) {
            this.loading = true;
            this.error = null;
            try{
              const params: any = {};
              if (search) params.search = search;
              if (status) params.status = status;
              if (insurancePlanId) params.insurancePlanId = insurancePlanId;
                const response = await axios.get<CommonResponseInterface<Claim[]>>(basePostUrl, { params });
                this.claims = response.data.data;
                if (this.claims.length === 0) {
                    toast.warning('Data claim kosong.');
                } else {
                    toast.success('Data claim berhasil dimuat.');
                }
                return response.data.data;
            } catch (error) {
                this.error = error instanceof Error ? error.message : 'Unknown error';
                toast.error(`Gagal memuat data claim: ${this.error}`);
                return [];
            } finally {
                this.loading = false;
            }
        },
      async fetchClaimById(id: string) {
        this.loading = true;
        this.currentClaim = null;
        this.error = null;
        try {
          const response = await axios.get<CommonResponseInterface<Claim>>(`${basePostUrl}/${id}`);
          this.currentClaim = response.data.data;
          return this.currentClaim;
        } catch (error) {
          this.error = error instanceof Error ? error.message : 'Unknown error';
          toast.error(`Gagal mengambil data claim ${id}: ${this.error}`);
          return null;
        } finally {
          this.loading = false;
        }
      },

      async fetchUserClaim(orderedPlanId: string) {
          this.loading = true;
          this.currentClaim = null;
          this.error = null;
          try {
              const response = await axios.get<CommonResponseInterface<Claim[]>>(`${basePostUrl}/customer/${orderedPlanId}`);
              this.claims = response.data.data;
              return this.claims;
          } catch (error) {
              this.error = error instanceof Error ? error.message : 'Unknown error';
              toast.error(`Gagal mengambil data claim user: ${this.error}`);
              return null;
          } finally {
              this.loading = false;
          }
      },

      async acceptClaim(payload: ClaimAcceptRequest): Promise<boolean> {
        this.loading = true;
        this.error = null;
        try {
          const response = await axios.put<CommonResponseInterface<Claim>>(`${basePostUrl}/accept`, payload);
          if (response.status === 200) {
            toast.success('Claim berhasil disetujui.');
            return true;
          }
          return false;
        } catch (error) {
          this.error = error instanceof Error ? error.message : 'Unknown error';
          toast.error(`Gagal memproses claim: ${this.error}`);
          return false;
        } finally {
          this.loading = false;
        }
      },

      async rejectClaim(payload: ClaimRejectRequest): Promise<boolean> {
        this.loading = true;
        this.error = null;
        try {
          const response = await axios.put<CommonResponseInterface<Claim>>(`${basePostUrl}/reject`, payload);
          if (response.status === 200) {
            toast.success('Claim berhasil ditolak.');
            return true;
          }
          return false;
        } catch (error) {
          this.error = error instanceof Error ? error.message : 'Unknown error';
          toast.error(`Gagal memproses claim: ${this.error}`);
          return false;
        } finally {
          this.loading = false;
        }
      },

      async createClaim(payload: CreateClaimRequest): Promise<boolean> {
        this.loading = true
        this.error = null
        try {
          const response = await axios.post<CommonResponseInterface<Claim>>(
            `${basePostUrl}/create`,
            payload
          )

          if (response.status === 200) {
            toast.success('Claim berhasil dibuat.')
            return true
          }
          return false
        } catch (error) {
          this.error = error instanceof Error ? error.message : 'Unknown error'
          if (axios.isAxiosError(error) && error.response?.data?.message) {
            toast.error(`Gagal membuat claim: ${error.response.data.message}`)
          } else {
            toast.error(`Gagal membuat claim: ${this.error}`)
          }
          return false
        } finally {
          this.loading = false
        }
      }
    }
});
