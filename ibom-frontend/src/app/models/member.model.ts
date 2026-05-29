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
