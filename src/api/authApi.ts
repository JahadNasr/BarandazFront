import api from "./axios";

export interface AuthResponse {
  userId: string;
  accessToken: string;
  refreshToken: string;
  expiresIn: number;
  userRole: string;
  isNewUser: boolean;
}

export const requestOtp = async (phoneNumber: string): Promise<void> => {
  await api.post("/Otp/request", {
    phoneNumber,
  });
};

export const verifyOtp = async (
  phoneNumber: string,
  otpCode: string,
): Promise<AuthResponse> => {
  const response = await api.post<AuthResponse>("/Otp", {
    phoneNumber,
    otpCode,
  });

  return response.data;
};
