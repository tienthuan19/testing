import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, throwError } from 'rxjs';
import { catchError } from 'rxjs/operators';
import { environment } from '../../../environments/environment';
import {
  BaseMasterData,
  MasterSkill,
  MasterLanguage,
  MasterTool,
  MasterProgrammingLanguage,
  CreateMasterRequest,
  UpdateMasterRequest,
  MasterListResponse,
  MasterResponse
} from '../../models/master-data.model';

@Injectable({
  providedIn: 'root',
})
export class MasterDataService {
  private readonly apiUrl = `${environment.apiUrl}/master`;

  constructor(private readonly http: HttpClient) {}

  getMasterSkillsList(): Observable<MasterSkill[]> {
    return this.http.get<MasterSkill[]>(`${this.apiUrl}/skills`).pipe(
      catchError((error) => {
        console.error('Get master skills failed', error);
        return throwError(() => error);
      })
    );
  }

  getMasterLanguageList(): Observable<MasterLanguage[]> {
    return this.http.get<MasterLanguage[]>(`${this.apiUrl}/languages`).pipe(
      catchError((error) => {
        console.error('Get master languages failed', error);
        return throwError(() => error);
      })
    );
  }

  getMasterToolsList(): Observable<MasterTool[]> {
    return this.http.get<MasterTool[]>(`${this.apiUrl}/tools`).pipe(
      catchError((error) => {
        console.error('Get master tools failed', error);
        return throwError(() => error);
      })
    );
  }

  getMasterProgrammingLanguagesList(): Observable<MasterProgrammingLanguage[]> {
    return this.http.get<MasterProgrammingLanguage[]>(`${this.apiUrl}/programming-languages`).pipe(
      catchError((error) => {
        console.error('Get master programming languages failed', error);
        return throwError(() => error);
      })
    );
  }

  getSkillById(id: number): Observable<MasterResponse<MasterSkill>> {
    return this.http
      .get<MasterResponse<MasterSkill>>(`${this.apiUrl}/skills/${id}`)
      .pipe(
        catchError((error) => {
          console.error('Get master skills by ID failed', error);
          return throwError(() => error);
        })
      );
  }

  getLanguageById(id: number): Observable<MasterResponse<MasterLanguage>> {
    return this.http
      .get<MasterResponse<MasterLanguage>>(`${this.apiUrl}/languages/${id}`)
      .pipe(
        catchError((error) => {
          console.error('Get master languages by ID failed', error);
          return throwError(() => error);
        })
      );
  }

  createMasterLanguages(request: CreateMasterRequest): Observable<MasterResponse<MasterLanguage>> {
    return this.http.post<MasterResponse<MasterLanguage>>(`${this.apiUrl}/languages`, request).pipe(
      catchError((error) => {
        console.error('Create master languages failed', error);
        return throwError(() => error);
      })
    );
  }

  createMasterSkills(request: CreateMasterRequest): Observable<MasterResponse<MasterSkill>> {
    return this.http.post<MasterResponse<MasterSkill>>(`${this.apiUrl}/skills`, request).pipe(
      catchError((error) => {
        console.error('Create master skills failed', error);
        return throwError(() => error);
      })
    );
  }

  createMasterTools(request: CreateMasterRequest): Observable<MasterResponse<MasterTool>> {
    return this.http.post<MasterResponse<MasterTool>>(`${this.apiUrl}/tools`, request).pipe(
      catchError((error) => {
        console.error('Create master tools failed', error);
        return throwError(() => error);
      })
    );
  }

  createMasterProgrammingLanguages(
    request: CreateMasterRequest
  ): Observable<MasterResponse<MasterProgrammingLanguage>> {
    return this.http.post<MasterResponse<MasterProgrammingLanguage>>(
      `${this.apiUrl}/programming-languages`,
      request
    ).pipe(
      catchError((error) => {
        console.error('Create master programming languages failed', error);
        return throwError(() => error);
      })
    );
  }

  updateMasterLanguages(
    id: number,
    request: UpdateMasterRequest
  ): Observable<MasterResponse<MasterLanguage>> {
    return this.http.put<MasterResponse<MasterLanguage>>(`${this.apiUrl}/languages/${id}`, request).pipe(
      catchError((error) => {
        console.error('Update master languages failed', error);
        return throwError(() => error);
      })
    );
  }

  updateMasterSkills(
    id: number,
    request: UpdateMasterRequest
  ): Observable<MasterResponse<MasterSkill>> {
    return this.http.put<MasterResponse<MasterSkill>>(`${this.apiUrl}/skills/${id}`, request).pipe(
      catchError((error) => {
        console.error('Update master skills failed', error);
        return throwError(() => error);
      })
    );
  }

  updateMasterTools(id: number, request: UpdateMasterRequest): Observable<MasterResponse<MasterTool>> {
    return this.http.put<MasterResponse<MasterTool>>(`${this.apiUrl}/tools/${id}`, request).pipe(
      catchError((error) => {
        console.error('Update master tools failed', error);
        return throwError(() => error);
      })
    );
  }

  updateMasterProgrammingLanguages(
    id: number,
    request: UpdateMasterRequest
  ): Observable<MasterResponse<MasterProgrammingLanguage>> {
    return this.http.put<MasterResponse<MasterProgrammingLanguage>>(
      `${this.apiUrl}/programming-languages/${id}`,
      request
    ).pipe(
      catchError((error) => {
        console.error('Update master programming languages failed', error);
        return throwError(() => error);
      })
    );
  }

  deleteMasterSkill(id: number): Observable<void> {
    return this.http.delete<void>(`${this.apiUrl}/skills/${id}`).pipe(
      catchError((error) => {
        console.error('Delete master skills failed', error);
        return throwError(() => error);
      })
    );
  }

  deleteMasterLanguage(id: number): Observable<void> {
    return this.http.delete<void>(`${this.apiUrl}/languages/${id}`).pipe(
      catchError((error) => {
        console.error('Delete master languages failed', error);
        return throwError(() => error);
      })
    );
  }

  deleteMasterTool(id: number): Observable<void> {
    return this.http.delete<void>(`${this.apiUrl}/tools/${id}`).pipe(
      catchError((error) => {
        console.error('Delete master tools failed', error);
        return throwError(() => error);
      })
    );
  }

  deleteMasterProgrammingLanguage(id: number): Observable<void> {
    return this.http.delete<void>(`${this.apiUrl}/programming-languages/${id}`).pipe(
      catchError((error) => {
        console.error('Delete master programming languages failed', error);
        return throwError(() => error);
      })
    );
  }
}

