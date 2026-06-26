// Profile Models

export interface CreateProfileRequest {
  profileName?: string;
  firstName?: string;
  lastName?: string;
  title?: string;
  yoe?: number;
  characteristic?: string;
  technical?: string;
  confirmCreation?: boolean;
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
  user_id: number;
  profilename?: string;
  firstname?: string;
  lastname?: string;
  title?: string;
  yearsOfExperience?: number;
  characteristicDescription?: string;
  technicalDescription?: string;
  createdAt?: string;
  updatedAt?: string;
}

export interface GetProfileResponse {
  profile?: Profile;
  summary?: string;
}

// ============ Backend DTOs for profile view ============

export interface ViewProfileResponse {
  id: string;
  firstname: string;
  lastname: string;
  title: string;
  yearsOfExperience: number;
  characteristicDescription: string;
  technicalDescription: string;
  certificates: CertificateResponse[];
  educations: EducationResponse[];
  languages: ProfileLanguageResponse[];
  skills: ProfileSkillsResponse[];
  projects: ProjectResponse[];
}

export interface EducationResponse {
  id: string;
  schoolname: string;
  degree: string;
  fieldOfStudy: string;
  isCompleted: boolean;
  startDate: string; // ISO date
  endDate?: string; // ISO date
}

export interface CertificateResponse {
  profileID: string;
  name: string;
  issueDate: string; // ISO date
}


export interface ProfileLanguageResponse {
  profileLangId: number;
  langId: number;
  name: string;
  level: string;
}

export interface ProfileSkillsResponse {
  /** ProfileSkills PK (used by backend PUT/DELETE /skills/{skillId}) */
  profileSkillId?: number;

  /** Master skill id */
  skillId: number;
  skillName: string;
  experienceYears: number;
  lastUsed: string;
}

export interface ProjectResponse {
  profileId: string;
  description: string;
  isCompleted?: boolean;
  startDate?: string;
  endDate?: string;
  position?: string;
  teamSize?: number;
  responsibilities?: string;
  technologiesUsed?: string;
}

// ============ Update payloads ============

export interface UpdateAboutMeRequest {
  firstName: string;
  lastName: string;
  title: string;
  yearsOfExperience: number;
  characteristicDescription: string;
  technicalDescription: string;
}

export interface UpdateProfileEducationRequest {
  schoolName: string;
  degree: string;
  fieldOfStudy: string;
  isCompleted: boolean;
  startDate: string; // ISO date
  endDate?: string; // ISO date
}

export interface UpdateProfileCertificateRequest {
  name?: string;
  issueDate?: string; // ISO date
}

export interface UpdateProjectRequest {
  description?: string;
  isCompleted?: boolean;
  startDate?: string;
  endDate?: string;
  position?: string;
  teamSize?: number;
  responsibilities?: string;
  technologiesUsed?: string;
}


export interface UpdateProfileLanguageRequest {
  /** Master language id (language_id) */
  languageId?: number;
  level?: string;
}


export interface UpdateProfileSkillsRequest {
  /** Master skill id to update the FK (skill_id) */
  skillId?: number;

  experienceYears?: number;
  lastUsed?: string;
}


export interface UpdateProjectRequest {
  description?: string;
  isCompleted?: boolean;
  startDate?: string;
  endDate?: string;
  position?: string;
  teamSize?: number;
  responsibilities?: string;
  technologiesUsed?: string;
}

export interface CreateEducationResponse {
  id: number;
  profileId: string;
  schoolName: string;
  degree: string;
  fieldOfStudy: string;
  isCompleted: boolean;
  startDate: string;
  endDate?: string;
}

// ============ Create payloads (for CRUD modals) ============

export interface CreateProfileEducationRequest {
  schoolName: string;
  degree: string;
  fieldOfStudy: string;
  isCompleted: boolean;
  startDate: string; // ISO date
  endDate?: string; // ISO date
}

export interface CreateProfileCertificateRequest {
  name: string;
  issueDate: string; // ISO date
}

export type LanguageLevel = 'INTERMEDIATE' | 'BEGINNER' | 'NATIVE' | 'ADVANCED';

export interface CreateProfileLanguageRequest {
  languageId: number;
  level: LanguageLevel;
}

export interface CreateProfileSkillsRequest {
  skillId: number;
  experienceYears: number;
  lastUsed: string;
}

export interface CreateProjectRequest {
  name: string;
  description: string;
  isCompleted: boolean;
  startDate: string; // ISO date
  endDate?: string; // ISO date
  position: string;
  teamSize: number;
  responsibilities?: string;
  programmingLanguageIds?: number[];
  toolIds?: number[];
}


