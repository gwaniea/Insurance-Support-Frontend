import type { CreatePolicyRequest, Policy } from '@/interfaces/policy.interface.ts';
import { defineStore } from 'pinia';
import axios from "axios";
import { toast } from 'vue-sonner';
import type { CommonResponseInterface } from '@/interfaces/common.response.interface';
import type { OrderedPlan } from "@/interfaces/orderedplan.interface.ts";

const basePoliciesUrl = import.meta.env.VITE_API_URL + '/policies';
const baseOrderedPlanUrl = import.meta.env.VITE_API_URL + '/orderedplans';
const baseSupportUrl = import.meta.env.VITE_API_URL + '/support-tickets';


// URL API Eksternal dari ENV
const VEHICLE_API = import.meta.env.VITE_VEHICLE_API_URL;
const ACCOMMODATION_API = import.meta.env.VITE_ACCOMMODATION_API_URL;
const FLIGHT_API = import.meta.env.VITE_FLIGHT_API_URL;
const TOUR_API = import.meta.env.VITE_TOUR_PACKAGE_API_URL;

export const usePolicyStore = defineStore('policy', {
    state: () => ({
        policies: [] as Policy[],
        loading: false,
        currentPolicy: null as Policy | null,
        currentOrderedPlans: [] as OrderedPlan[],
        error: null as string | null,
        // State baru untuk menampung booking eksternal
        externalBookings: [] as any[],

    }),
    actions: {
        async fetchPolicies(search?: string) {
            this.loading = true;
            this.error = null;
            try {
                const params: any = {};
                if (search) params.search = search;

                const response = await axios.get<CommonResponseInterface<Policy[]>>(basePoliciesUrl, { params });
                this.policies = response.data.data;
                return response.data.data;
            } catch (error) {
                this.error = error instanceof Error ? error.message : 'Unknown error';
                toast.error(`Gagal memuat data policy: ${this.error}`);
                return [];
            } finally {
                this.loading = false;
            }
        },

        // --- ACTION BARU: Fetch External Bookings ---
        async fetchExternalBookings(service: string) {
            this.loading = true;
            this.externalBookings = [];

            try {
                const params: any = {};
                params.serviceSource = service;
                const response = await axios.get<CommonResponseInterface<Policy[]>>(`${baseSupportUrl}/bookings-options`, { params });
                if (Array.isArray(response.data)) {
                    this.externalBookings = response.data;
                } else if (response.data && Array.isArray(response.data.data)) {
                    this.externalBookings = response.data.data;
                } else {
                    this.externalBookings = [];
                }

                if(this.externalBookings.length === 0) {
                    toast.info(`Tidak ada data booking ditemukan untuk layanan ${service}`);
                }

            } catch (error) {
                console.error(error);
                toast.error(`Gagal mengambil data booking dari layanan ${service}. Pastikan backend service berjalan.`);
                this.externalBookings = [];
            } finally {
                this.loading = false;
            }
        },

        async createPolicy(payload: CreatePolicyRequest): Promise<Policy | null> {
            this.loading = true;
            this.error = null;
            try {
                const response = await axios.post<CommonResponseInterface<Policy>>(`${basePoliciesUrl}/create`, payload);

                if (response.status === 200) {
                    this.currentPolicy = response.data.data;
                    toast.success(`Policy ${response.data.data.id} berhasil dibuat.`);
                    return response.data.data;
                }
                return null;
            } catch (error) {
                this.error = error instanceof Error ? error.message : 'Unknown error';
                toast.error(`Gagal membuat policy: ${this.error}`);
                return null;
            } finally {
                this.loading = false;
            }
        },
        async fetchPolicyDetails(policyId: string) {
            this.loading = true;
            this.error = null;
            this.currentPolicy = null;
            this.currentOrderedPlans = [];

            try {
                const policyResponse = await axios.get<CommonResponseInterface<Policy>>(`${basePoliciesUrl}/${policyId}`);
                this.currentPolicy = policyResponse.data.data;

                const orderedPlanResponse = await axios.get<CommonResponseInterface<OrderedPlan[]>>(baseOrderedPlanUrl, {
                    params: { policyId: policyId }
                });
                this.currentOrderedPlans = orderedPlanResponse.data.data;

                toast.success('Detail policy berhasil dimuat.');

            } catch (error) {
                this.error = error instanceof Error ? error.message : 'Unknown error';
                toast.error(`Gagal memuat detail policy: ${this.error}`);
            } finally {
                this.loading = false;
            }
        }
    }
});
