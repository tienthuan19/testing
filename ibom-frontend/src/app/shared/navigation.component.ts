import { Component, inject, signal } from '@angular/core';
import { Router, RouterLink, RouterLinkActive, NavigationEnd } from '@angular/router';
import { filter } from 'rxjs/operators';
import { AuthService } from '../core/services/auth.service';
import { ThemeService } from '../core/services/theme.service';

// Quan trọng: Import AsyncPipe
import { AsyncPipe } from '@angular/common';

@Component({
  selector: 'app-navigation',
  standalone: true,
  imports: [RouterLink, RouterLinkActive, AsyncPipe], // Thêm AsyncPipe vào đây
  template: `
    <nav class="sidebar">
      <img class="logo" src="/img/logo.png" alt="Logo" />
      <div class="sidebar-header">
        <h2>iBOM</h2>
      </div>
      <ul class="nav-links">
        <li>
          <a routerLink="/dashboard" routerLinkActive="active">Dashboard</a>
        </li>

        @if (authService.isAdminOrManager$ | async) {
          <li>
            <a routerLink="/user-mgmt" routerLinkActive="active">User Management</a>
          </li>
          <li>
            <a routerLink="/members" routerLinkActive="active">Members</a>
          </li>
          <li>
            <a routerLink="/master-data" routerLinkActive="active">Master Data</a>
          </li>
        }

        <li>
          <a routerLink="/profile" routerLinkActive="active">My Profile</a>
        </li>
      </ul>

      <div class="sidebar-footer">
<!--        <button-->
<!--          type="button"-->
<!--          class="theme-toggle-btn"-->
<!--          (click)="toggleTheme()"-->
<!--          aria-label="Toggle theme"-->
<!--        >-->
<!--          {{ themeLabel }} Mode-->
<!--        </button>-->

        <button (click)="logout()" class="btn-logout">Logout</button>
      </div>
    </nav>
  `,
  styles: [
    `
      .sidebar {
        width: 250px;
        position: fixed;
        top: 0;
        left: 0;
        bottom: 0;
        background: rgba(255, 255, 255, 0.5) !important;
        backdrop-filter: blur(25px) saturate(200%);
        -webkit-backdrop-filter: blur(25px) saturate(200%);
        border-right: 1px solid rgba(255, 255, 255, 0.5);
        box-shadow: 2px 0 20px rgba(0, 0, 0, 0.02);
        padding: 2.5rem 1rem;
        display: flex;
        flex-direction: column;
        z-index: 100;
        box-sizing: border-box;
      }

      .sidebar-header h2 {
        color: #0f172a;
        font-size: 26px;
        font-weight: 850;
        margin: 0 0 2rem 0;
        padding-left: 0.8rem;
        letter-spacing: -0.04em;
      }

      .sidebar-header {
        display: flex;
        align-items: center;
        gap: 12px;
        padding-left: 0.8rem;
        margin-bottom: 2rem;
      }

      .logo {
        align-items: center;
        width: 10rem;
        height: 10rem;
        object-fit: contain;
      }

      .nav-links {
        list-style: none;
        padding: 0;
        margin: 0;
        flex-grow: 1;
      }

      .nav-links li {
        margin-bottom: 0.35rem;
      }

      .nav-links a {
        display: block;
        padding: 0.75rem 1rem;
        color: #1e293b !important;
        font-weight: 600;
        font-size: 14.5px;
        text-decoration: none;
        border-radius: 12px;
        transition: all 0.2s cubic-bezier(0.25, 1, 0.5, 1);
      }

      .nav-links a:hover {
        background: rgba(255, 255, 255, 0.5) !important;
        color: #0071e3 !important;
        transform: translateX(2px);
      }

      .nav-links a.active {
        background: #0071e3 !important;
        color: #ffffff !important;
        font-weight: 600;
        box-shadow: 0 6px 16px rgba(0, 113, 227, 0.25);
      }

      .sidebar-footer {
        margin-top: auto;
        display: flex;
        flex-direction: column;
        gap: 0.75rem;
      }

      /* CSS thêm cho nút Theme mượt mà hợp với UI mới */
      .theme-toggle-btn {
        width: 100%;
        background: rgba(0, 0, 0, 0.05) !important;
        border: none;
        color: #1e293b !important;
        border-radius: 12px;
        padding: 0.6rem;
        font-weight: 600;
        font-size: 13px;
        cursor: pointer;
        transition: all 0.2s ease;
      }

      .theme-toggle-btn:hover {
        background: rgba(0, 0, 0, 0.1) !important;
      }

      .btn-logout {
        width: 100%;
        background: rgba(255, 59, 48, 0.9) !important;
        border: 1px solid rgba(255, 255, 255, 0.1) !important;
        color: white !important;
        border-radius: 12px !important;
        padding: 0.8rem !important;
        font-weight: 700;
        font-size: 14.5px;
        cursor: pointer;
        transition: all 0.2s ease;
        box-shadow: 0 4px 12px rgba(255, 59, 48, 0.15);
      }

      .btn-logout:hover {
        background: rgb(255, 69, 58) !important;
        transform: scale(0.98);
        box-shadow: 0 6px 16px rgba(255, 59, 48, 0.25);
      }
    `,
  ],
})
export class NavigationComponent {
  private readonly themeService = inject(ThemeService);
  private readonly router = inject(Router);
  public readonly authService = inject(AuthService);

  protected readonly activePath = signal('');

  constructor() {
    this.activePath.set(this.router.url);

    this.router.events
      .pipe(filter((e): e is NavigationEnd => e instanceof NavigationEnd))
      .subscribe(() => this.activePath.set(this.router.url));
  }

  // get themeLabel(): string {
  //   return this.themeService.getTheme() === 'dark' ? '☀️ Light' : '🌙 Dark';
  // }

  toggleTheme(): void {
    this.themeService.toggleTheme();
  }

  logout(): void {
    this.authService.logout();
  }
}
