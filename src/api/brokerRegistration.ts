import api from "./axios";

export type BrokerNaturalStatus = 1 | 2;

export interface RegisterBrokerRequest {
  userId: string;
  name: string;
  lastName: string;
  fatherName: string;
  nationalCode: string;
  phoneNumber: string;
  landlinePhone: string | null;
  brokerProvince: string;
  brokerCity: string;
  brokerAddress: string;
  status: BrokerNaturalStatus;
  bornDate: string;
  companyName?: string | null;
  companyRegisterNumber?: string | null;
  companyNationalId?: string | null;
}

export const registerBroker = async (
  request: RegisterBrokerRequest,
): Promise<string> => {
  const response = await api.post<string>("/Brokers", request);

  return response.data;
};
