// Master Data Models

export interface BaseMasterData {
  id: number;
  name: string;
  createdBy?: string;
  createdAt?: string;
}


export interface MasterSkill extends BaseMasterData {}

export interface MasterLanguage extends BaseMasterData {}

export interface MasterProgrammingLanguage extends BaseMasterData {}

export interface MasterTool extends BaseMasterData {}



export interface CreateMasterRequest {
  name: string;
}



export interface UpdateMasterRequest {
  name?: string;
}


export interface MasterListResponse<T> {
  data: T[];
  total?: number;
  message?: string;
}


export interface MasterResponse<T> {
  data?: T;
  message?: string;
}

