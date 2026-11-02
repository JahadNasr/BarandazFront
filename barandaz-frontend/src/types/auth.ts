export interface AuthResponse {
  userId: string;
  accessToken: string;
  refreshToken: string;
  expiresIn: number;
  userRole: string;
  isNewUser: boolean;
}
