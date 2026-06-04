import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, throwError, of } from 'rxjs';
import { catchError } from 'rxjs/operators';
import { environment } from '../../../environments/environment';
import {
  CreateProfileRequest,
  CreateProfileResponse,
  CopyProfileRequest,
  CopyProfileResponse,
  Profile,
  GetProfileResponse,
} from '../../models/profile.model';

@Injectable({
  providedIn: 'root',
})
export class ProfileService {
  private readonly apiUrl = `${environment.apiUrl}/profiles`;

  constructor(private readonly http: HttpClient) {}

  createProfile(request: CreateProfileRequest): Observable<CreateProfileResponse> {
    return this.http.post<CreateProfileResponse>(`${this.apiUrl}`, request).pipe(
      catchError((error) => {
        console.error('Create profile failed', error);
        return throwError(() => error);
      })
    );
  }

  copyProfile(sourceProfileId: string, request: CopyProfileRequest): Observable<CopyProfileResponse> {
    return this.http
      .post<CopyProfileResponse>(`${this.apiUrl}/copy/${sourceProfileId}`, request)
      .pipe(
        catchError((error) => {
          console.error('Copy profile failed', error);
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

  updateProfile(id: string, request: CreateProfileRequest): Observable<CreateProfileResponse> {
    return this.http.put<CreateProfileResponse>(`${this.apiUrl}/${id}`, request).pipe(
      catchError((error) => {
        console.error('Update profile failed', error);
        return throwError(() => error);
      })
    );
  }

  deleteProfile(id: string): Observable<any> {
    return this.http.delete(`${this.apiUrl}/${id}`).pipe(
      catchError((error) => {
        console.error('Delete profile failed', error);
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

  getProfileAbout(profileId: string): Observable<any> {
    return of({}).pipe(
      catchError((error) => {
        console.error('Get profile about failed', error);
        return throwError(() => error);
      })
    );
  }

  getProfileEducation(profileId: string): Observable<any[]> {
    return of([]).pipe(
      catchError((error) => {
        console.error('Get profile education failed', error);
        return throwError(() => error);
      })
    );
  }

  getProfileLanguage(profileId: string): Observable<any[]> {
    return of([]).pipe(
      catchError((error) => {
        console.error('Get profile language failed', error);
        return throwError(() => error);
      })
    );
  }

  getProfileCertificate(profileId: string): Observable<any[]> {
    return of([]).pipe(
      catchError((error) => {
        console.error('Get profile certificate failed', error);
        return throwError(() => error);
      })
    );
  }

  getProfileProject(profileId: string): Observable<any[]> {
    return of([]).pipe(
      catchError((error) => {
        console.error('Get profile project failed', error);
        return throwError(() => error);
      })
    );
  }

  getProfileSkills(profileId: string): Observable<any[]> {
    return of([]).pipe(
      catchError((error) => {
        console.error('Get profile skills failed', error);
        return throwError(() => error);
      })
    );
  }
}
