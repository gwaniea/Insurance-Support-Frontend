export interface Policy {
    id: string;
    bookingId: string;
    userId: string;
    startDate: string;
    status: string;
    service: string;
    totalCoverage: number;
    totalPrice: number;
    orderedPlansId: string[];
    plansAmount: number;
    createdAt: string;
    updatedAt: string;
}

export interface CreatePolicyRequest {
  userId: string;
  service: string;
  bookingId: string;
  insurancePlanId: string[];
}


