// Profile Models

export interface CreateProfileRequest {
  [key: string]: any;
}

export interface CreateProfileResponse {
  id?: string;
  message?: string;
  data?: any;
  userProfile?: Profile;
}

export interface CopyProfileRequest {
  [key: string]: any;
}

export interface CopyProfileResponse {
  id?: string;
  message?: string;
  data?: any;
}

export interface Profile {
  id: string;
  name: string;
  createdAt?: string;
  updatedAt?: string;
  [key: string]: any;
}
