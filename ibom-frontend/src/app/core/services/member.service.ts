import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, throwError } from 'rxjs';
import { catchError } from 'rxjs/operators';
import { environment } from '../../../environments/environment';
import {
  Member,
  CreateMemberRequest,
  UpdateMemberRequest,
  MemberListResponse,
  MemberResponse,
} from '../../models/member.model';

@Injectable({
  providedIn: 'root',
})
export class MemberService {
  private readonly apiUrl = `${environment.apiUrl}/members`;

  constructor(private readonly http: HttpClient) {}

  getMembers(): Observable<MemberListResponse> {
    return this.http.get<MemberListResponse>(`${this.apiUrl}`).pipe(
      catchError((error) => {
        console.error('Get members failed', error);
        return throwError(() => error);
      })
    );
  }

  getMemberById(id: string): Observable<MemberResponse> {
    return this.http.get<MemberResponse>(`${this.apiUrl}/${id}`).pipe(
      catchError((error) => {
        console.error('Get member failed', error);
        return throwError(() => error);
      })
    );
  }

  createMember(request: CreateMemberRequest): Observable<MemberResponse> {
    return this.http.post<MemberResponse>(`${this.apiUrl}`, request).pipe(
      catchError((error) => {
        console.error('Create member failed', error);
        return throwError(() => error);
      })
    );
  }

  updateMember(id: string, request: UpdateMemberRequest): Observable<MemberResponse> {
    return this.http.put<MemberResponse>(`${this.apiUrl}/${id}`, request).pipe(
      catchError((error) => {
        console.error('Update member failed', error);
        return throwError(() => error);
      })
    );
  }

  deleteMember(id: string): Observable<any> {
    return this.http.delete(`${this.apiUrl}/${id}`).pipe(
      catchError((error) => {
        console.error('Delete member failed', error);
        return throwError(() => error);
      })
    );
  }
}
