import api from "./axios";

/*
 * استان‌ها و شهرها — از بک‌اند (GET /Locations)
 * داده‌ها seed شده در دیتابیس هستند.
 */

export interface Province {
  id: number;
  name: string;
}

export interface City {
  id: number;
  provinceId: number;
  name: string;
}

export const getProvinces = async (): Promise<Province[]> => {
  const response = await api.get<Province[]>("/Locations/provinces");
  const data = response.data;

  if (Array.isArray(data)) return data;
  if (data && typeof data === "object" && "value" in data) {
    return (data as { value: Province[] }).value ?? [];
  }

  return [];
};

export const getCities = async (provinceId: number): Promise<City[]> => {
  const response = await api.get<City[]>("/Locations/cities", {
    params: { provinceId },
  });

  const data = response.data;

  if (Array.isArray(data)) return data;
  if (data && typeof data === "object" && "value" in data) {
    return (data as { value: City[] }).value ?? [];
  }

  return [];
};
