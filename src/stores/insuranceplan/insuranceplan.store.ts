import type { InsurancePlan, InsurancePlanRequest } from '@/interfaces/insuranceplan.interface';
import { defineStore } from 'pinia';
import axios, {isAxiosError} from "axios";
import { toast } from 'vue-sonner';
import type { CommonResponseInterface } from '@/interfaces/common.response.interface';

const baseInsurancePlanUrl = import.meta.env.VITE_API_URL + '/insuranceplans';

export const useInsurancePlanStore = defineStore('insuranceplan', {
    state: () => ({
        insurancePlans: [] as InsurancePlan[],
        loading: false,
        error: null as string | null
    }),
    actions: {
      async fetchInsurancePlans(keyword?: string) {
        this.loading = true;
        this.error = null;
        try{
          const params: any = {};
          if (keyword) params.search = keyword;

          const response = await axios.get<CommonResponseInterface<InsurancePlan[]>>(baseInsurancePlanUrl, { params });

          this.insurancePlans = response.data.data;
          if (this.insurancePlans.length === 0) {
            toast.warning('Data insurance kosong.');
          } else {
            toast.success('Data insurance berhasil dimuat.');
          }
          return response.data.data;
        } catch (error) {
          this.error = error instanceof Error ? error.message : 'Unknown error';
          toast.error(`Gagal memuat data insurance: ${this.error}`);
          return [];
        } finally {
          this.loading = false;
        }
      },

        async fetchInsurancePlanById(id: string){
            this.loading = true;
            this.error = null;
            try{
                const response = await axios.get<CommonResponseInterface<InsurancePlan>>(`${baseInsurancePlanUrl}/${id}`);
                return response.data.data;
            } catch (error) {
                this.error = error instanceof Error ? error.message : 'Unknown error';
                toast.error(`Gagal memuat data insurance: ${this.error}`);
                return null;
            } finally {
                this.loading = false;
            }
        },

      async createInsurancePlan(planData: InsurancePlanRequest) {
        this.loading = true;
        this.error = null;
        try{
          const response = await axios.post<CommonResponseInterface<InsurancePlan>>(`${baseInsurancePlanUrl}/create`, planData);
          if (response.status === 201 || response.status === 200) {
            this.insurancePlans.push(response.data.data);
            toast.success('Insurance plan berhasil dibuat.');
            return response.data.data;
          }
        } catch (error) {
          this.error = error instanceof Error ? error.message : 'Unknown error';
          toast.error('Gagal membuat insurance plan: ' + this.error);
        } finally {
          this.loading = false;
        }
      },

      async updateInsurancePlan(planData: InsurancePlanRequest) {
        this.loading = true;
        this.error = null;
        try{
          const response = await axios.put<CommonResponseInterface<InsurancePlan>>(`${baseInsurancePlanUrl}/update`, planData);
          if (response.status === 201 || response.status === 200) {
            toast.success('Insurance plan berhasil diperbarui.');
            return response.data.data;
          } else if (response.status === 404) {
            toast.warning('Insurance plan tidak ditemukan: Data insurance plan yang akan diperbarui tidak ditemukan.')
          }
        } catch (error) {
          this.error = error instanceof Error ? error.message : 'Unknown error';
          toast.error(`Gagal memperbarui insurance plan: ${this.error}`);
        } finally {
          this.loading = false;
        }
      },

      async deleteInsurancePlan(id: string): Promise<boolean> {
        this.loading = true;
        this.error = null;
        try{
          const response = await axios.delete<CommonResponseInterface<null>>(`${baseInsurancePlanUrl}/delete/${id}`);
          if (response.status === 200 || response.status === 201) {
            this.insurancePlans = this.insurancePlans.filter(plan => plan.id !== id);
            toast.success('Insurance plan berhasil dihapus.');
            return true;
          }
          return false;
        } catch (error) {
          this.error = error instanceof Error ? error.message : 'Unknown error';
          let errorMessage = 'Gagal menghapus Insurance Plan.';

          if (isAxiosError(error) && error.response) {
            const backendResponse = error.response.data as CommonResponseInterface<any>;

            errorMessage = backendResponse.message || 'Gagal menghapus Insurance Plan.';

            if (error.response.status === 400) {
              toast.error(errorMessage);
            } else if (error.response.status === 404) {
              toast.error(errorMessage);
            } else {
              toast.error(errorMessage);
            }
          } else {
            toast.error(errorMessage);
          }

          return false;
        } finally {
          this.loading = false;
        }
      }
    }
});
