export interface Claim {
    id: string;
    status: string;
    proof: string;
    rejectionReason: string;
    rejectionDescription: string;
    rejectionTimestamp: string;
    acceptedNote: string;
    acceptedTimestamp: string;
    orderedPlanId: string;
    daysSinceClaimed: string;
    planName: string;
}
export interface ClaimRejectRequest {
  id: string;
  rejectionDescription: string;
  rejectionReason: string;
}
export interface ClaimAcceptRequest {
  id: string;
  acceptedNote: string;
}
export interface CreateClaimRequest {
  orderedPlanId: string
  proof: string
}

