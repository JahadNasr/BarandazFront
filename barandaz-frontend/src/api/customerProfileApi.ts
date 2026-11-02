import api from "./axios";

export type CustomerRole = string;
export type CustomerStatus = string;

export interface CustomerProfile {
  id: string;

  name: string;
  lastName: string;

  nationalCode: string;

  email: string | null;

  role: CustomerRole;
  status: CustomerStatus;

  createdAt: string;
}

export async function getCustomerProfile(): Promise<CustomerProfile> {
  const userId = localStorage.getItem("userId");

  if (!userId) {
    throw new Error("شناسه کاربر یافت نشد. لطفاً دوباره وارد شوید.");
  }

  const response = await api.get<CustomerProfile>("/Customers/profile", {
    params: {
      userId,
    },
  });

  return response.data;
}
