import { Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable, throwError } from 'rxjs';
import { catchError } from 'rxjs/operators';
import { environment } from '../../../environments/environment';
import {
  Member,
  CreateMemberRequest,
  UpdateMemberRequest,
  MemberListResponse,
  MemberResponse,
  SkillSearchRequest,
  PaginatedResponse,
  MemberProfile,
  LanguageSearchRequest,
} from '../../models/member.model';

@Injectable({
  providedIn: 'root',
})
export class MemberService {
  private readonly apiUrl = `${environment.apiUrl}/members`;

  constructor(private readonly http: HttpClient) {}

  getMembersPaginated(page: number, size: number): Observable<PaginatedResponse<MemberProfile>> {
    const params = new HttpParams().set('page', page).set('size', size);
    return this.http.get<PaginatedResponse<MemberProfile>>(`${this.apiUrl}`, { params });
  }

  searchBySkill(skills: { skillId: number; seniorityId: number }[]): Observable<any> {

    const params = new HttpParams().set('skills', JSON.stringify(skills));
    return this.http.get<any>(`${this.apiUrl}/search-by-skill`, { params });
  }

  searchByLanguage(langs: { languageId: number; level: string }[]): Observable<any> {
    
    const params = new HttpParams().set('langs', JSON.stringify(langs));
    return this.http.get<any>(`${this.apiUrl}/search-by-language`, { params });
  }

  getMemberById(id: string): Observable<MemberResponse> {
    return this.http.get<MemberResponse>(`${this.apiUrl}/${id}`).pipe(
      catchError((error) => {
        console.error('Get member failed', error);
        return throwError(() => error);
      }),
    );
  }

  createMember(request: CreateMemberRequest): Observable<MemberResponse> {
    return this.http.post<MemberResponse>(`${this.apiUrl}`, request).pipe(
      catchError((error) => {
        console.error('Create member failed', error);
        return throwError(() => error);
      }),
    );
  }

  updateMember(id: string, request: UpdateMemberRequest): Observable<MemberResponse> {
    return this.http.put<MemberResponse>(`${this.apiUrl}/${id}`, request).pipe(
      catchError((error) => {
        console.error('Update member failed', error);
        return throwError(() => error);
      }),
    );
  }

  deleteMember(id: string): Observable<any> {
    return this.http.delete(`${this.apiUrl}/${id}`).pipe(
      catchError((error) => {
        console.error('Delete member failed', error);
        return throwError(() => error);
      }),
    );
  }
}
