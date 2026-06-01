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
  profilename?: string;
  name?: string;
  firstname?: string;
  lastname?: string;
  title?: string;
  yearsOfExperience?: number;
  characteristic?: string;
  characteristicDescription?: string;
  technical?: string;
  technicalDescription?: string;
  createdAt?: string;
  updatedAt?: string;
  [key: string]: any;
}

export interface GetProfileResponse {
  profile?: Profile;
  summary?: string;
}
