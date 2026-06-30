import { Injectable, Injector } from '@angular/core';
import {
  HttpRequest,
  HttpHandler,
  HttpEvent,
  HttpInterceptor,
  HttpErrorResponse,
} from '@angular/common/http';
import { Observable, throwError } from 'rxjs';
import { catchError, switchMap } from 'rxjs/operators';
import { AuthService } from '../services/auth.service';

@Injectable()
export class AuthInterceptor implements HttpInterceptor {
  private isRefreshing = false;

  constructor(private injector: Injector) {}

  intercept(
    request: HttpRequest<unknown>,
    next: HttpHandler
  ): Observable<HttpEvent<unknown>> {

    const token = localStorage.getItem('auth_token');

    const publicEndpoints = [
      '/auth/login',
      '/auth/register',
      '/auth/forgot-password',
      '/auth/reset-password',
      '/auth/refresh-token',
      '/auth/send-verification-code'
    ];

    const isPublicEndpoint = publicEndpoints.some(endpoint =>
      request.url.includes(endpoint)
    );

    // Attach JWT cho mọi API ngoại trừ các API public
    if (token && !isPublicEndpoint) {
      request = this.addToken(request, token);
    }

    return next.handle(request).pipe(
      catchError((error: HttpErrorResponse) => {

        if (
          error.status === 401 &&
          !this.isRefreshing &&
          !request.url.includes('/auth/refresh-token')
        ) {

          console.log('[AuthInterceptor] 401 -> refresh token');

          this.isRefreshing = true;

          const authService = this.injector.get(AuthService);

          return authService.refreshToken().pipe(
            switchMap(response => {

              this.isRefreshing = false;

              const newToken = response.accessToken;

              if (newToken) {
                localStorage.setItem('auth_token', newToken);

                return next.handle(
                  this.addToken(request, newToken)
                );
              }

              authService.logout();
              return throwError(() => error);
            }),
            catchError(err => {

              this.isRefreshing = false;

              console.error(
                '[AuthInterceptor] Refresh token failed',
                err
              );

              authService.logout();

              return throwError(() => err);
            })
          );
        }

        return throwError(() => error);
      })
    );
  }

  private addToken(
    request: HttpRequest<unknown>,
    token: string
  ): HttpRequest<unknown> {

    return request.clone({
      setHeaders: {
        Authorization: `Bearer ${token}`,
      },
    });
  }
}
