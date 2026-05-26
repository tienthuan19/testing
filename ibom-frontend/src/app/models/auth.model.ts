export interface LoginRequest {
  email: string;
  password: string;
}

export interface UserInfo {
  id: number;
  username: string;
  email: string;
  role: string;
}

export interface LoginResponse {
  accessToken?: string;
  refreshToken?: string;
  userInfo?: UserInfo;
  message?: string;
}

export interface AuthResponse {
  success: boolean;
  message: string;
  data?: any;
}
