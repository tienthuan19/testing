import { Injectable } from '@angular/core';
import { CanActivate, Router, UrlTree } from '@angular/router';
import { Observable } from 'rxjs';
import { filter, map, take } from 'rxjs/operators';
import { AuthService } from '../services/auth.service';

@Injectable({
  providedIn: 'root',
})
export class RoleGuard implements CanActivate {
  constructor(
    private authService: AuthService,
    private router: Router
  ) {}

  canActivate(): Observable<boolean | UrlTree> {
    return this.authService.currentUser$.pipe(
      // 1. Wait until currentUser is populated (if a token exists) to prevent race conditions on page refresh
      filter((user) => user !== null || !localStorage.getItem('auth_token')),
      take(1),
      map((user) => {
        // 2. Check if the user has required permissions
        if (user && (user.role === 'ADMIN' || user.role === 'MANAGER')) {
          return true;
        }

        return this.router.createUrlTree(['/404']);
      })
    );
  }
}
