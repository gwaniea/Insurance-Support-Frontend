export interface OrderedPlan {
  id: string;
  status: string;
  expiredDate: string;
  insurancePlanId: string;
  policyId: string;
  claimsId: string[];
  createdAt: string;
  updatedAt: string;
  isExpired: boolean;
}
