export interface DataPoint {
  label: string
  count: number
}

export interface StatisticsResponse {
  dataPoints: DataPoint[]
}

export interface DashboardStatistics {
  totalInsurancePlans: number
  totalPolicies: number
  totalClaims: number
}
