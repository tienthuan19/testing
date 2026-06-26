import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { catchError, throwError, Observable, of } from 'rxjs';
import { environment } from '../../../environments/environment';
import {
  CreateProfileRequest,
  CreateProfileResponse,
  CopyProfileRequest,
  CopyProfileResponse,
  GetProfileResponse,
  Profile,
  UpdateAboutMeRequest,
  ViewProfileResponse,
  UpdateProfileEducationRequest,
  UpdateProfileCertificateRequest,
  UpdateProfileLanguageRequest,
  UpdateProfileSkillsRequest,
  UpdateProjectRequest,
  CreateProfileEducationRequest,
  CreateProfileCertificateRequest,
  CreateProfileLanguageRequest,
  CreateProfileSkillsRequest,
  CreateProjectRequest,
} from '../../models/profile.model';

// Project sub-resources
interface CreateProjectProgrammingLanguagesRequest {
  programmingLanguagesId: number;
}

interface CreateProjectToolsRequest {
  toolsId: number;
}


@Injectable({
  providedIn: 'root',
})
export class ProfileService {
  private readonly apiUrl = `${environment.apiUrl}/profiles`;

  constructor(private readonly http: HttpClient) {}

  // ============ Profiles ============
  createProfile(request: CreateProfileRequest): Observable<CreateProfileResponse> {
    return this.http.post<CreateProfileResponse>(`${this.apiUrl}`, request).pipe(
      catchError((error) => {
        console.error('Create profile failed', error);
        return throwError(() => error);
      })
    );
  }

  getMyProfiles(): Observable<GetProfileResponse[]> {
    return this.http.get<GetProfileResponse[]>(`${this.apiUrl}/me`).pipe(
      catchError((error) => {
        console.error('Get my profiles failed', error);
        return throwError(() => error);
      })
    );
  }

  getProfile(id: string): Observable<Profile> {
    return this.http.get<Profile>(`${this.apiUrl}/${id}`).pipe(
      catchError((error) => {
        console.error('Get profile failed', error);
        return throwError(() => error);
      })
    );
  }

  // Backend: PUT /api/profiles/{id}
  updateAboutMe(profileId: string, request: UpdateAboutMeRequest): Observable<any> {
    return this.http.put(`${this.apiUrl}/${profileId}`, request).pipe(
      catchError((error) => {
        console.error('Update about me failed', error);
        return throwError(() => error);
      })
    );
  }

  // Backend: GET /api/profiles/{id}
  getProfileView(profileId: string): Observable<ViewProfileResponse> {
    return this.http.get<ViewProfileResponse>(`${this.apiUrl}/${profileId}`).pipe(
      catchError((error) => {
        console.error('Get profile view failed', error);
        return throwError(() => error);
      })
    );
  }

  // ============ Education CRUD ============
  createEducation(profileId: string, request: CreateProfileEducationRequest): Observable<any> {
    return this.http.post(`${this.apiUrl}/${profileId}/educations`, request).pipe(
      catchError((error) => {
        console.error('Create education failed', error);
        return throwError(() => error);
      })
    );
  }

  updateEducation(profileId: string, educationId: number, request: UpdateProfileEducationRequest): Observable<any> {
    return this.http.put(
      `${this.apiUrl}/${profileId}/educations/${educationId}`,
      request
    ).pipe(
      catchError((error) => {
        console.error('Update education failed', error);
        return throwError(() => error);
      })
    );
  }

  deleteEducation(profileId: string, educationId: number): Observable<void> {
    return this.http.delete<void>(`${this.apiUrl}/${profileId}/educations/${educationId}`).pipe(
      catchError((error) => {
        console.error('Delete education failed', error);
        return throwError(() => error);
      })
    );
  }

  // ============ Certificate CRUD ============
  createCertificate(profileId: string, request: CreateProfileCertificateRequest): Observable<any> {
    return this.http.post(`${this.apiUrl}/${profileId}/certificate`, request).pipe(
      catchError((error) => {
        console.error('Create certificate failed', error);
        return throwError(() => error);
      })
    );
  }

  updateCertificate(profileId: string, certificateId: number, request: UpdateProfileCertificateRequest): Observable<any> {
    return this.http.put(
      `${this.apiUrl}/${profileId}/certificate/${certificateId}`,
      request
    ).pipe(
      catchError((error) => {
        console.error('Update certificate failed', error);
        return throwError(() => error);
      })
    );
  }

  deleteCertificate(profileId: string, certificateId: number): Observable<void> {
    return this.http.delete<void>(`${this.apiUrl}/${profileId}/certificate/${certificateId}`).pipe(
      catchError((error) => {
        console.error('Delete certificate failed', error);
        return throwError(() => error);
      })
    );
  }

  // ============ Project CRUD ============
  createProject(profileId: string, request: CreateProjectRequest): Observable<any> {
    return this.http.post(`${this.apiUrl}/${profileId}/projects`, request).pipe(
      catchError((error) => {
        console.error('Create project failed', error);
        return throwError(() => error);
      })
    );
  }

  updateProject(profileId: string, projectId: number, request: UpdateProjectRequest): Observable<any> {
    return this.http.put(`${this.apiUrl}/${profileId}/projects/${projectId}`, request).pipe(
      catchError((error) => {
        console.error('Update project failed', error);
        return throwError(() => error);
      })
    );
  }

  deleteProject(profileId: string, projectId: number): Observable<void> {
    return this.http.delete<void>(`${this.apiUrl}/${profileId}/projects/${projectId}`).pipe(
      catchError((error) => {
        console.error('Delete project failed', error);
        return throwError(() => error);
      })
    );
  }

  // ============ Project programming languages mappings ============
  createProjectProgrammingLanguage(
    profileId: string,
    projectId: number,
    request: CreateProjectProgrammingLanguagesRequest
  ): Observable<any> {
    return this.http
      .post(`${this.apiUrl}/${profileId}/projects/${projectId}/programminglanguages`, request)
      .pipe(
        catchError((error) => {
          console.error('Create project programming language mapping failed', error);
          return throwError(() => error);
        })
      );
  }

  deleteProjectProgrammingLanguage(
    profileId: string,
    projectId: number,
    programmingLanguagesId: number
  ): Observable<void> {
    return this.http
      .delete<void>(
        `${this.apiUrl}/${profileId}/projects/${projectId}/programminglanguages/${programmingLanguagesId}`
      )
      .pipe(
        catchError((error) => {
          console.error('Delete project programming language mapping failed', error);
          return throwError(() => error);
        })
      );
  }

  // ============ Project tools mappings ============
  createProjectTool(
    profileId: string,
    projectId: number,
    request: CreateProjectToolsRequest
  ): Observable<any> {
    return this.http
      .post(`${this.apiUrl}/${profileId}/projects/${projectId}/tools`, request)
      .pipe(
        catchError((error) => {
          console.error('Create project tool mapping failed', error);
          return throwError(() => error);
        })
      );
  }

  deleteProjectTool(
    profileId: string,
    projectId: number,
    toolsId: number
  ): Observable<void> {
    return this.http
      .delete<void>(`${this.apiUrl}/${profileId}/projects/${projectId}/tools/${toolsId}`)
      .pipe(
        catchError((error) => {
          console.error('Delete project tool mapping failed', error);
          return throwError(() => error);
        })
      );
  }


  // ============ Language CRUD ============
  createLanguage(profileId: string, request: CreateProfileLanguageRequest): Observable<any> {
    return this.http.post(`${this.apiUrl}/${profileId}/languages`, request).pipe(
      catchError((error) => {
        console.error('Create language failed', error);
        return throwError(() => error);
      })
    );
  }

  updateLanguage(profileId: string, languageId: number, request: UpdateProfileLanguageRequest): Observable<any> {
    return this.http.put(`${this.apiUrl}/${profileId}/languages/${languageId}`, request).pipe(
      catchError((error) => {
        console.error('Update language failed', error);
        return throwError(() => error);
      })
    );
  }

  deleteLanguage(profileId: string, languageId: number): Observable<void> {
    return this.http.delete<void>(`${this.apiUrl}/${profileId}/languages/${languageId}`).pipe(
      catchError((error) => {
        console.error('Delete language failed', error);
        return throwError(() => error);
      })
    );
  }

  // ============ Skills CRUD ============
  createSkill(profileId: string, request: CreateProfileSkillsRequest): Observable<any> {
    return this.http.post(`${this.apiUrl}/${profileId}/skills`, request).pipe(
      catchError((error) => {
        console.error('Create skill failed', error);
        return throwError(() => error);
      })
    );
  }

  updateSkill(
    profileId: string,
    profileSkillId: number,
    request: UpdateProfileSkillsRequest
  ): Observable<any> {
    // Backend expects UpdateProfileSkillsRequest with required fields:
    // skillId, experienceYears, lastUsed
    const payload = {
      skillId: request.skillId,
      experienceYears: request.experienceYears,
      lastUsed: request.lastUsed,
    };

    return this.http
      .put(`${this.apiUrl}/${profileId}/skills/${profileSkillId}`, payload)
      .pipe(
        catchError((error) => {
          console.error('Update skill failed', error);
          return throwError(() => error);
        })
      );
  }


  deleteSkill(profileId: string, skillId: number): Observable<void> {
    return this.http.delete<void>(`${this.apiUrl}/${profileId}/skills/${skillId}`).pipe(
      catchError((error) => {
        console.error('Delete skill failed', error);
        return throwError(() => error);
      })
    );
  }

  // ============ Compatibility stubs for existing component (will be removed later) ============
  getProfileAbout(_profileId: string): Observable<any> {
    return of({});
  }
  getProfileEducation(_profileId: string): Observable<any[]> {
    return of([]);
  }
  getProfileLanguage(_profileId: string): Observable<any[]> {
    return of([]);
  }
  getProfileCertificate(_profileId: string): Observable<any[]> {
    return of([]);
  }
  getProfileProject(_profileId: string): Observable<any[]> {
    return of([]);
  }
  getProfileSkills(_profileId: string): Observable<any[]> {
    return of([]);
  }

  // Old name used by current ProfileComponent
  updateProfile(profileId: string, request: any): Observable<any> {
    // route to updateAboutMe
    return this.updateAboutMe(profileId, request);
  }

  copyProfile(_sourceProfileId: string, _request: CopyProfileRequest): Observable<CopyProfileResponse> {
    return of({});
  }
  deleteProfile(profileId: string): Observable<void> {
    return this.http.delete<void>(`${this.apiUrl}/${profileId}`).pipe(
      catchError((error) => {
        console.error('Delete profile failed', error);
        return throwError(() => error);
      })
    );
  }
}

