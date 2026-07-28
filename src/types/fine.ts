export type FineStatus = "pending" | "paid" | "under_review";
export type Fine = { amountCents: number; createdAt: string; description: string | null; driverName: string | null; dueDate: string | null; id: number; occurredAt: string; paymentQrPayload: string | null; plate: string | null; reason: string; status: FineStatus; updatedAt: string; userId: number };
export type FineFilter = "all" | "week" | "month" | "pending" | "paid" | "overdue" | "appeal";
export type FineSummary = { monthCount: number; paidAmountCents: number; paidCount: number; pendingAmountCents: number; pendingCount: number; totalCount: number; weekCount: number };
