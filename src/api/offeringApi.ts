import api from "./axios";

/*
 * DTO متناظر با OfferingDto بک‌اند (GET /api/Offerings/{id})
 * پاسخ داخل پوشش Result<T> است: { isSuccess, error, value }
 */

export interface OfferingDetail {
  id: number;
  productType: string;
  qualityGrade: string;
  packagingTypeId: number;

  totalWeight: number;
  soldWeight: number;
  reservedWeight: number;
  availableWeight: number;
  minimumOrderWeight: number;
  basePrice: number;
  weightUnit: string;
  currency: string;

  createdAt: string;
  expiryDate?: string | null;
  deliveryTimeInDays: number;

  description?: string | null;
  imageUrl?: string | null;
  sourceReferenceId?: string | null;
  transportType?: string | null;

  status: string;
  supplyChannel: string;
}

export const getOfferingById = async (
  id: string | number,
): Promise<OfferingDetail> => {
  const response = await api.get(`/Offerings/${id}`);

  const result = response.data;

  // پوشش Result<T> بک‌اند: { isSuccess, error, value }
  if (result && typeof result === "object" && "value" in result) {
    return result.value;
  }

  if (result && typeof result === "object" && "data" in result) {
    return result.data;
  }

  return result;
};
