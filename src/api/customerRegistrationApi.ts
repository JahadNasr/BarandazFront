import api from "./axios";

export type CustomerRole = 1 | 2 | 3;

export interface RegisterCustomerRequest {
  userId: string;
  name: string;
  lastName: string;
  nationalCode: string;
  customerRole: CustomerRole;
  email: string | null;
}

export const registerCustomer = async (
  request: RegisterCustomerRequest,
): Promise<void> => {
  await api.post("/Customers", request);
};
