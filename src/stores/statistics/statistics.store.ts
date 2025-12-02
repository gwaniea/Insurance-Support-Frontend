import { defineStore } from 'pinia'
import axios from 'axios'
import { toast } from 'vue-sonner'
import type { CommonResponseInterface } from '@/interfaces/common.response.interface'
import type { StatisticsResponse, DashboardStatistics, DataPoint } from '@/interfaces/statistics.interface'

const baseStatisticsUrl = import.meta.env.VITE_API_URL + '/statistics'

export const useStatisticsStore = defineStore('statistics', {
  state: () => ({
    statisticsData: null as StatisticsResponse | null,
    dashboardStats: null as DashboardStatistics | null,
    serviceDistribution: [] as DataPoint[],
    loading: false,
    error: null as string | null
  }),

  actions: {
async fetchServiceDistribution() {
      try {
        const response = await axios.get<CommonResponseInterface<StatisticsResponse>>(
          `${baseStatisticsUrl}/service-distribution`
        )
        this.serviceDistribution = response.data.data.dataPoints 
        
      } catch (error) {
        console.error("Failed to fetch service distribution", error)
        this.serviceDistribution = []
      }
    },
    async fetchStatistics(timePeriod: string, service: string) {
      this.loading = true
      this.error = null
      try {
        const response = await axios.get<CommonResponseInterface<StatisticsResponse>>(
          baseStatisticsUrl,
          {
            params: { timePeriod, service }
          }
        )
        this.statisticsData = response.data.data
      } catch (error) {
        this.error = error instanceof Error ? error.message : 'Unknown error'
        toast.error(`Gagal memuat data statistik: ${this.error}`)
      } finally {
        this.loading = false
      }
    },
    async fetchGlobalStats() {
          try {
            const response = await axios.get<CommonResponseInterface<DashboardStatistics>>(
              `${baseStatisticsUrl}/global`
            )
            this.dashboardStats = response.data.data
          } catch (error) {
            console.error("Failed to fetch global stats", error)
          }
        }
  }
})
