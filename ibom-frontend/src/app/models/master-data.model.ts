// Master Data Models

export interface MasterData {
  id: string;
  key: string;
  value: string;
  category?: string;
  description?: string;
  status?: string;
  createdAt?: string;
  updatedAt?: string;
  [key: string]: any;
}

export interface CreateMasterDataRequest {
  key: string;
  value: string;
  category?: string;
  description?: string;
  [key: string]: any;
}

export interface UpdateMasterDataRequest {
  key?: string;
  value?: string;
  category?: string;
  description?: string;
  status?: string;
  [key: string]: any;
}

export interface MasterDataListResponse {
  data: MasterData[];
  total?: number;
  page?: number;
  pageSize?: number;
  message?: string;
  [key: string]: any;
}

export interface MasterDataResponse {
  id?: string;
  message?: string;
  data?: MasterData;
  [key: string]: any;
}
