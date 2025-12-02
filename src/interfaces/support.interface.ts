export interface CreateSupportTicketRequest {
    subject: string;
    externalServiceSource: string;
    externalBookingId: string;
    messageBody: string;
}

export interface SupportTicket {
    id: string;
    userId: string;
    subject: string;
    status: string;
    externalServiceSource: string;
    externalBookingId: string;
    createdAt: string;
    updatedAt: string;
}
