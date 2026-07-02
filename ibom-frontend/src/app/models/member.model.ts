// Member Models

export interface Member {
  id: string;
  username: string;
  email: string;
  firstName?: string;
  lastName?: string;
  role?: string;
  status?: string;
  createdAt?: string;
  updatedAt?: string;
  [key: string]: any;
}

export interface CreateMemberRequest {
  username: string;
  email: string;
  firstName?: string;
  lastName?: string;
  role?: string;
  [key: string]: any;
}

export interface UpdateMemberRequest {
  username?: string;
  email?: string;
  firstName?: string;
  lastName?: string;
  role?: string;
  status?: string;
  [key: string]: any;
}

export interface MemberListResponse {
  data: Member[];
  total?: number;
  page?: number;
  pageSize?: number;
  message?: string;
  [key: string]: any;
}

export interface MemberResponse {
  id?: string;
  message?: string;
  data?: Member;
  [key: string]: any;
}

export interface PaginatedResponse<T> {
  content: T[];
  totalPages: number;
  totalElements: number;
  size?: number;
  number?: number;
}


export interface ProfileResponse {
  profileId: string;
  profileName: string;
}


export interface UserAccount {
  id: string;
  name: string;
  email: string;
  role: string;
  isActive: boolean;
  profiles?: ProfileResponse[];
}

export interface MemberProfile {
  id: string;
  name: string;
  email: string;
  title: string;
}

export interface SkillSearchRequest {
  skillId: number;
  seniorityId: number;
}

export interface LanguageSearchRequest {
  languageId: number;
  level: string;
}
