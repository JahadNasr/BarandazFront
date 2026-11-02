import api from "./axios";

/* =========================
   Broker
========================= */

export interface Broker {
  id: string;
  name: string;
  lastName: string;
  countOfAllBrokerage: number;
  countOfSuccessBrokerage: number;
}

/* =========================
   Broker Profile
========================= */

export interface BrokerProfile {
  name: string;
  lastName: string;
  countOfActiveOfferings: number;
  totalCredit: number;
  lockedCredit: number;
}

/* =========================
   Broker Offering
   مطابق BrokerOfferingDto در Backend
========================= */

export interface BrokerOffering {
  id: string;
  product: string;
  unitPrice: number;
  quantity: string;
  status: number;
  customerID: string;
}

/* =========================
   API Result
========================= */

export interface ApiResult<T = unknown> {
  isSuccess: boolean;
  value?: T;
  error?: {
    code?: string;
    message?: string;
  };
}

/* =========================
   Get Brokers
========================= */

export const getBrokers = async (): Promise<Broker[]> => {
  const response = await api.get<Broker[]>("/Brokers");

  return response.data;
};

/* =========================
   Get Broker Profile
========================= */

export const getBrokerProfile = async (
  userId: string,
): Promise<BrokerProfile> => {
  const response = await api.get<BrokerProfile>("/Brokers/profile", {
    params: {
      UserId: userId,
    },
  });

  return response.data;
};

/* =========================
   Get Broker Offerings
========================= */

export const getBrokerOfferings = async (
  userId: string,
): Promise<BrokerOffering[]> => {
  const response = await api.get<BrokerOffering[]>("/Brokers/offerings", {
    params: {
      UserId: userId,
    },
  });

  return response.data;
};

/* =========================
   Send Offering Request To Broker
========================= */

export interface SendOfferingRequestToBrokerRequest {
  offeringId: string;
  brokerId: string;
}

export const sendOfferingRequestToBroker = async (
  data: SendOfferingRequestToBrokerRequest,
): Promise<ApiResult> => {
  const response = await api.post<ApiResult>("/Offerings/request/broker", data);

  return response.data;
};
