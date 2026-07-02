import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Router } from '@angular/router';
import { BehaviorSubject, Observable, throwError } from 'rxjs';
import { tap, catchError, map } from 'rxjs/operators';
import { environment } from '../../../environments/environment';
import {
  LoginRequest,
  LoginResponse,
  RegisterRequest,
  RegisterResponse,
  RefreshTokenRequest,
  RefreshTokenResponse,
  LogoutRequest,
  ForgotPasswordRequest,
  ForgotPasswordResponse,
  ResetPasswordRequest,
  ResetPasswordResponse,
  UserInfoResponse,
} from '../../models/auth.model';

@Injectable({
  providedIn: 'root',
})
export class AuthService {
  private readonly _authenticated$ = new BehaviorSubject<boolean>(this.hasToken());
  private readonly _currentUser$ = new BehaviorSubject<UserInfoResponse | null>(this.getSavedUser());
  private readonly apiUrl = `${environment.apiUrl}/auth`;

  constructor(private readonly http: HttpClient, private readonly router: Router) {
    this.loadCurrentUser();
  }

  // Public Observables
  get isAuthenticated$(): Observable<boolean> {
    return this._authenticated$.asObservable();
  }

  get isAuthenticated(): boolean {
    return this._authenticated$.value;
  }

  get currentUser$(): Observable<UserInfoResponse | null> {
    return this._currentUser$.asObservable();
  }

  get currentUser(): UserInfoResponse | null {
    return this._currentUser$.value;
  }

  private getSavedUser(): UserInfoResponse | null {
    const saved = localStorage.getItem('user_info');
    try {
      return saved ? JSON.parse(saved) : null;
    } catch (e) {
      return null;
    }
  }

  // Private Helpers
  private hasToken(): boolean {
    return !!localStorage.getItem('auth_token');
  }

  private loadCurrentUser(): void {
    console.log('[AuthService] loadCurrentUser() token=', this.getAuthToken());
    if (this.hasToken()) {
      // Chỉ cần subscribe thôi, việc next() đã xử lý an toàn trong tap() của getCurrentUser
      this.getCurrentUser().subscribe({
        error: (err) => {
          console.error('[AuthService] getCurrentUser() failed', err);
        },
      });
    }
  }

  // Authentication Methods
  login(email: string, password: string): Observable<LoginResponse> {
    const loginRequest: LoginRequest = { email, password };
    return this.http.post<LoginResponse>(`${this.apiUrl}/login`, loginRequest).pipe(
      tap((response) => {
        this.handleAuthResponse(response);
      }),
      catchError((error) => {
        console.error('Login failed', error);
        return throwError(() => error);
      })
    );
  }

  getRole(): UserInfoResponse['role'] | null {
    return this._currentUser$.value?.role ?? null;
  }

  // Giữ lại hàm đồng bộ cho DashboardComponent gọi không lỗi
  isAdminOrManager(): boolean {
    const role = this.getRole();
    return role === 'ADMIN' || role === 'MANAGER';
  }

  // Luồng dữ liệu kiểm tra quyền bất đồng bộ (Reactive) chống Flickering/mất tab khi reload
  get isAdminOrManager$(): Observable<boolean> {
    return this._currentUser$.pipe(
      map((user: UserInfoResponse | null) => user?.role === 'ADMIN' || user?.role === 'MANAGER')
    );
  }

  register(
    email: string,
    username: string,
    password: string,
    verificationCode?: string
  ): Observable<RegisterResponse> {
    const registerRequest: RegisterRequest = {
      email,
      username,
      password,
      verificationCode,
    };
    return this.http
      .post<RegisterResponse>(`${this.apiUrl}/register`, registerRequest)
      .pipe(
        tap((response) => {
          console.log('Registration successful', response);
        }),
        catchError((error) => {
          console.error('Registration failed', error);
          return throwError(() => error);
        })
      );
  }

  logout(): void {
    const refreshToken = this.getRefreshToken();
    const request: LogoutRequest = { refreshToken };

    this.clearSession();

    if (refreshToken) {
      this.http.post(`${this.apiUrl}/logout`, request).subscribe({
        next: () => {},
        error: (error) => {
          console.warn('Logout request failed', error);
        },
      });
    }

    this.router.navigate(['/login']);
  }

  private clearSession(): void {
    localStorage.removeItem('auth_token');
    localStorage.removeItem('refresh_token');
    localStorage.removeItem('user_info'); // Xóa user_info
    this._authenticated$.next(false);
    this._currentUser$.next(null);
  }

  getCurrentUser(): Observable<UserInfoResponse> {
    return this.http.get<any>(`${this.apiUrl}/me`).pipe(
      tap((response: any) => {
        // Bóc tách an toàn: Kiểm tra nếu API trả về bọc trong 'data' hoặc 'userInfo'
        let userInfo = response;
        if (response?.data) {
          userInfo = response.data;
        } else if (response?.userInfo) {
          userInfo = response.userInfo;
        }
        if (userInfo && userInfo.role) {
          localStorage.setItem('user_info', JSON.stringify(userInfo));
          this._currentUser$.next(userInfo);
        }
      }),
      catchError((error) => {
        console.error('Failed to get current user', error);
        return throwError(() => error);
      })
    );
  }

  refreshToken(): Observable<RefreshTokenResponse> {
    const refreshToken = localStorage.getItem('refresh_token');
    if (!refreshToken) {
      this.logout();
      return throwError(() => new Error('No refresh token available'));
    }

    const request: RefreshTokenRequest = { refreshToken };
    return this.http
      .post<RefreshTokenResponse>(`${this.apiUrl}/refresh-token`, request)
      .pipe(
        tap((response) => {
          if (response.accessToken) {
            localStorage.setItem('auth_token', response.accessToken);
            this._authenticated$.next(true);
          }
          if (response.refreshToken) {
            localStorage.setItem('refresh_token', response.refreshToken);
          }
        }),
        catchError((error) => {
          console.error('Token refresh failed', error);
          this.logout();
          return throwError(() => error);
        })
      );
  }

  forgotPassword(email: string): Observable<ForgotPasswordResponse> {
    const request: ForgotPasswordRequest = { email };
    return this.http
      .post<ForgotPasswordResponse>(`${this.apiUrl}/forgot-password`, request)
      .pipe(
        catchError((error) => {
          console.error('Forgot password request failed', error);
          return throwError(() => error);
        })
      );
  }

  resetPassword(token: string, newPassword: string): Observable<ResetPasswordResponse> {
    const request: ResetPasswordRequest = { token, newPassword };
    return this.http
      .post<ResetPasswordResponse>(`${this.apiUrl}/reset-password`, request)
      .pipe(
        catchError((error) => {
          console.error('Reset password failed', error);
          return throwError(() => error);
        })
      );
  }

  private handleAuthResponse(response: LoginResponse): void {
    if (response.accessToken) {
      localStorage.setItem('auth_token', response.accessToken);
      this._authenticated$.next(true);
    }
    if (response.refreshToken) {
      localStorage.setItem('refresh_token', response.refreshToken);
    }
    if (response.userInfo) {
      // Lưu thông tin userInfo xuống localStorage
      localStorage.setItem('user_info', JSON.stringify(response.userInfo));
      this._currentUser$.next(response.userInfo);
    }
  }

  getAuthToken(): string | null {
    return localStorage.getItem('auth_token');
  }

  getRefreshToken(): string | null {
    return localStorage.getItem('refresh_token');
  }
}
