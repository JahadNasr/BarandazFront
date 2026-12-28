import api from "./axios";

export interface BoardOffering {
  id: string;
  productName: string;
  totalWeight: number;
  unit: string;
  basePrice: number;
  supplierName: string;
  creationDate: string;
  auctionEndTime?: string | null;
  availableWeight?: number;
  minimumOrderWeight?: number;
  status: number;
}

export const getBoardOfferings = async (): Promise<BoardOffering[]> => {
  const response = await api.get("/board");

  const result = response.data;

  if (Array.isArray(result)) {
    return result;
  }

  return result.data ?? result.value ?? [];
};
