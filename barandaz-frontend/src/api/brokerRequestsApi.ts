import api from "./axios";

/* =========================================================
   Offering Request
========================================================= */

export interface OfferingRequest {
  offeringId: string;
  supplierId: string;
  productId: string;
  productName: string;
  unitOfMeasure: string;
  totalWeight: string;
  basePrice: number;
}

/* =========================================================
   Get Broker Offering Requests
   GET: /api/Brokers/requests
========================================================= */

export const getBrokerOfferingRequests = async (
  userId: string,
): Promise<OfferingRequest[]> => {
  const response = await api.get<OfferingRequest[]>("/Brokers/requests", {
    params: {
      UserId: userId,
    },
  });

  return response.data;
};

/* =========================================================
   Approve Offering Request
   POST: /api/Brokers/requests/approve

   Body:
   {
      UserId: string,
      OfferingId: string
   }
========================================================= */

export const approveOfferingRequest = async (
  userId: string,
  offeringId: string,
): Promise<void> => {
  await api.post("/Brokers/requests/approve", {
    UserId: userId,
    OfferingId: offeringId,
  });
};

/* =========================================================
   Send Offering To Modification
   POST: /api/Brokers/modification

   Backend Command:

   {
      SupplierId: string,
      Broker_UserId: string,
      OfferingId: string,
      Message: string
   }
========================================================= */

export const sendOfferingToModification = async (
  supplierId: string,
  brokerUserId: string,
  offeringId: string,
  message: string,
): Promise<void> => {
  await api.post("/Brokers/modification", {
    SupplierId: supplierId,
    Broker_UserId: brokerUserId,
    OfferingId: offeringId,
    Message: message,
  });
};
