import api from "./axios";

/* =========================================================
   Product
========================================================= */

export interface Product {
  productId: string;
  productName: string;
}

/* =========================================================
   Create Offering
========================================================= */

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

/* =========================================================
   Customer Balance
========================================================= */

export interface CustomerBalance {
  balance: number;
  currency: string;
}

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

/* =========================================================
   Customer Offerings
========================================================= */

export interface CustomerOffering {
  productName: string;
  amount: string;
  price: number;
  createDate: string;
  status: number | string;
  unit: string;
  quantity: number;
  id?: string;

  supplierBrokerId?: string | null;
  supplierBrokerName?: string | null;
}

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

/* =========================================================
   Active Offerings
========================================================= */

export interface CustomerActiveOffering {
  productName: string;
  amount: string;
  createDate: string;
  status: number;
}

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

/* =========================================================
   Modification Offerings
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

export async function getCustomerModificationOfferings(): Promise<
  CustomerModificationOffering[]
> {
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
}

/* =========================================================
   Get Offering By Id
========================================================= */

export interface CustomerOfferingDetails {
  productName: string;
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

export async function getCustomerOfferingById(
  offeringId: string,
): Promise<CustomerOfferingDetails> {
  const userId = localStorage.getItem("userId");

  if (!userId) {
    throw new Error("شناسه کاربر یافت نشد.");
  }

  const response = await api.get<CustomerOfferingDetails>(
    "/Customers/offering",
    {
      params: {
        userId,
        offeringId,
      },
    },
  );

  return response.data;
}
export interface UpdateOfferingRequest {
  userId: string;
  offeringId: string;
  brokerId: string;

  basePrice: number;
  totalWigth: number;
  minOrder: number;
  deliveyDays: number;
}

export async function updateOffering(
  data: UpdateOfferingRequest,
): Promise<void> {
  await api.post("/Offerings/offering/modify", data);
}
/* =========================================================
   Disconnect Broker
========================================================= */

export async function disconnectBroker(
  offeringId: string,
  brokerId: string,
): Promise<void> {
  const userId = localStorage.getItem("userId") ?? "";

  await api.post(`/Offerings/${offeringId}/disconnect-broker`, {
    userId,
    offeringId,
    brokerId,
  });
}

/* =========================================================
   Wallet
========================================================= */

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

/* =========================================================
   Products
========================================================= */

export async function getProducts(): Promise<Product[]> {
  const response = await api.get<Product[]>("/Products");

  return response.data;
}

/* =========================================================
   Create Offering
========================================================= */

export async function createOffering(data: CreateOfferingRequest) {
  const response = await api.post("/Offerings", data);

  return response.data;
}
