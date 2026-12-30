import api from "./axios";

/*
 * درخواست خرید دو مرحله‌ای:
 * مرحله ۱ — خریدار درخواست خرید را با انتخاب کارگزار خود ثبت می‌کند
 * مرحله ۲ — کارگزار خریدار درخواست را تأیید می‌کند (تأیید = قفل اعتبار کارگزار)
 *
 * مسیرهای بک‌اند:
 * - POST /Offerings/{offeringId}/purchase-requests
 * - GET  /Customers/purchases?userId=...
 */

export interface CreatePurchaseRequestPayload {
  userId: string;
  brokerId: string;
  quantity: number;
}

export interface PurchaseRequestResult {
  transactionId: string;
  trackingCode: string;
  offeringId: string;
  quantity: number;
  status: string;
}

export interface PurchaseRequest {
  id: string;
  offeringId: string;
  productName: string;
  supplierName: string | null;
  buyerName: string | null;
  quantity: number;
  unitPrice: number;
  totalAmount: number;
  status: string;
  statusLabel: string;
  trackingCode: string;
  createdAt: string;
  brokerId: string | null;
}

/* نام‌گذاری وضعیت معامله برای نمایش فارسی */
export const PURCHASE_STATUS_LABELS: Record<string, string> = {
  PendingBrokerApproval: "در انتظار تأیید کارگزار",
  PendingCreditCheck: "در انتظار بررسی اعتبار",
  Locked: "تأیید شده — اعتبار قفل شد",
  Shipped: "ارسال شده",
  Settled: "تسویه شده",
  Released: "آزاد شده",
  Cancelled: "لغو شده",
};

export const statusLabel = (status: string): string =>
  PURCHASE_STATUS_LABELS[status] ?? status;

export const createPurchaseRequest = async (
  offeringId: string,
  payload: CreatePurchaseRequestPayload,
): Promise<PurchaseRequestResult> => {
  const response = await api.post(
    `/Offerings/${offeringId}/purchase-requests`,
    payload,
  );

  const data = response.data;

  // پوشش Result<T> بک‌اند
  if (data && typeof data === "object" && "value" in data) {
    return (data as { value: PurchaseRequestResult }).value;
  }

  return data as PurchaseRequestResult;
};

export const getMyPurchases = async (
  userId: string,
): Promise<PurchaseRequest[]> => {
  const response = await api.get("/Customers/purchases", {
    params: { userId },
  });

  const data = response.data;

  if (Array.isArray(data)) return data;
  if (data && typeof data === "object" && "value" in data) {
    return (data as { value: PurchaseRequest[] }).value ?? [];
  }

  return [];
};
