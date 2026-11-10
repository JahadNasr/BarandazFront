import api from "./axios";

export interface Product {
  productId: string;
  productName: string;
}

export interface CreateOfferingRequest {
  userId: string;
  productTypeName: string;
  productId: string;
  basePrice: number;
  totalWeight: number;
  minOrderQuantity: number;
  channel: number;
  qualityStandardId: number;
  qualityGradeName: string;
  deliveryProvince: string;
  deliveryCity: string;
  deliveryAddress: string;
  deliveryTimeInDays: number;
  packageTypeId: number;
}

export interface CustomerBalance {
  balance: number;
  currency: string;
}

export interface CustomerOffering {
  productName: string;
  amount: string;
  price: number;
  createDate: string;
  status: number | string;
  quantity: number;
  unit: string;
  id?: string;

  supplierBrokerId?: string | null;
  supplierBrokerName?: string | null;
}

export interface WalletTransaction {
  amout: number;
  balanceAfter: number;
  type: number;
  description: string;
  transactionDate: string;
}

export interface CustomerWallet {
  balance: number;
  status: number;
  transaction: WalletTransaction[];
}

export interface CustomerActiveOffering {
  productName: string;
  amount: string;
  createDate: string;
  status: number;
}

/* =========================================================
   عرضه‌های نیازمند اصلاح
========================================================= */

export interface CustomerModificationOffering {
  offeringId: string;
  brokerId: string;
  productName: string;
  amount: string;
  createDate: string;
  status: number;
  message: string;
}

export const getCustomerModificationOfferings = async (): Promise<
  CustomerModificationOffering[]
> => {
  const userId = localStorage.getItem("userId");

  if (!userId) {
    throw new Error("شناسه کاربر یافت نشد.");
  }

  const response = await api.get<CustomerModificationOffering[]>(
    "/Customers/offerings/modification",
    {
      params: {
        userId,
      },
    },
  );

  return response.data;
};

/* =========================================================
   سایر API ها
========================================================= */

export const getCustomerBalance = async (
  userId: string,
): Promise<CustomerBalance> => {
  const response = await api.get<CustomerBalance>("/Customers/balence", {
    params: {
      userId,
    },
  });

  return response.data;
};

export const getCustomerOfferings = async (
  userId: string,
): Promise<CustomerOffering[]> => {
  const response = await api.get<CustomerOffering[]>("/Customers/offerings", {
    params: {
      userId,
    },
  });

  return response.data;
};

export const getCustomerActiveOfferings = async (
  userId: string,
): Promise<CustomerActiveOffering[]> => {
  const response = await api.get<CustomerActiveOffering[]>(
    "/Customers/offerings/active",
    {
      params: {
        userId,
      },
    },
  );

  return response.data;
};

export async function getCustomerWallet(): Promise<CustomerWallet> {
  const userId = localStorage.getItem("userId");

  if (!userId) {
    throw new Error("شناسه کاربر یافت نشد.");
  }

  const response = await api.get<CustomerWallet>("/Customers/wallet", {
    params: {
      userId,
    },
  });

  return response.data;
}

export async function getProducts(): Promise<Product[]> {
  const response = await api.get<Product[]>("/Products");

  return response.data;
}

export async function createOffering(data: CreateOfferingRequest) {
  const response = await api.post("/Offerings", data);

  return response.data;
}
