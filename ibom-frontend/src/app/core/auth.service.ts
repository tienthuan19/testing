import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { BehaviorSubject, Observable } from 'rxjs';
import { tap, catchError } from 'rxjs/operators';
import { environment } from '../../environments/environment';
import { LoginRequest, LoginResponse } from '../models/auth.model';

@Injectable({
  providedIn: 'root'
})
export class AuthService {
  private readonly _authenticated$ = new BehaviorSubject<boolean>(this.hasToken());
  private readonly apiUrl = `${environment.apiUrl}/auth`;

  constructor(private readonly http: HttpClient) { }

  get isAuthenticated$(): Observable<boolean> {
    return this._authenticated$.asObservable();
  }

  get isAuthenticated(): boolean {
    return this._authenticated$.value;
  }

  private hasToken(): boolean {
    return !!localStorage.getItem('auth_token');
  }

  login(email: string, password: string): Observable<LoginResponse> {
    const loginRequest: LoginRequest = { email, password };
    return this.http.post<LoginResponse>(`${this.apiUrl}/login`, loginRequest)
      .pipe(
        tap(response => {
          if (response.accessToken) {
            localStorage.setItem('auth_token', response.accessToken);
            this._authenticated$.next(true);
          }
          if (response.refreshToken) {
            localStorage.setItem('refresh_token', response.refreshToken);
          }
        }),
        catchError(error => {
          console.error('Login failed', error);
          throw error;
        })
      );
  }

  logout(): void {
    localStorage.removeItem('auth_token');
    this._authenticated$.next(false);
    // Optionally call backend logout endpoint
    this.http.post(`${this.apiUrl}/logout`, {}).subscribe({
      error: (err) => console.error('Logout error:', err)
    });
  }

  getCurrentUser(): Observable<any> {
    return this.http.get(`${this.apiUrl}/me`);
  }

  refreshToken(): Observable<LoginResponse> {
    return this.http.post<LoginResponse>(`${this.apiUrl}/refresh-token`, {})
      .pipe(
        tap(response => {
          if (response.accessToken) {
            localStorage.setItem('auth_token', response.accessToken);
            this._authenticated$.next(true);
          }
          if (response.refreshToken) {
            localStorage.setItem('refresh_token', response.refreshToken);
          }
        })
      );
  }
}
