// Login
export interface LoginRequest {
  email: string;
  password: string;
}

export interface SendVerificationCodeRequest {
  email: string;
}

export interface UserInfo {
  id?: number;
  username: string;
  email?: string;
  role?: 'MEMBER' | 'MANAGER' | 'ADMIN';
}

export interface LoginResponse {
  accessToken?: string;
  refreshToken?: string;
  userInfo?: UserInfo;
  message?: string;
}

// Register
export interface RegisterRequest {
  email: string;
  username: string;
  password: string;
  verificationCode?: string;
}

export interface RegisterResponse {
  token?: string;
  user?: UserInfo;
  message?: string;
}

// Refresh Token
export interface RefreshTokenRequest {
  refreshToken: string;
}

export interface RefreshTokenResponse {
  accessToken: string;
  refreshToken?: string;
  message?: string;
}

export interface LogoutRequest {
  refreshToken?: string | null;
}

// Forgot Password
export interface ForgotPasswordRequest {
  email: string;
}

export interface ForgotPasswordResponse {
  message: string;
  verificationCode?: string;
}

// Reset Password
export interface ResetPasswordRequest {
  token: string;
  newPassword: string;
}

export interface ResetPasswordResponse {
  message: string;
}

// Generic Auth Response
export interface AuthResponse {
  success: boolean;
  message: string;
  data?: any;
}

// User Info Response
export interface UserInfoResponse {
  id?: number;
  username: string;
  email?: string;
  role?: 'MEMBER' | 'MANAGER' | 'ADMIN';
}
