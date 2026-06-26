import { Component, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { NavigationEnd, Router, RouterLink } from '@angular/router';
import { AuthService } from '../core/services/auth.service';
import { ThemeService } from '../core/services/theme.service';
import { filter } from 'rxjs/operators';

@Component({
  selector: 'app-navigation',
  standalone: true,
  imports: [CommonModule, RouterLink],
  template: `
    <nav class="nav-bar">
      <a class="brand" routerLink="/dashboard">iBOM</a>
      <div class="nav-links">
        <a
          routerLink="/dashboard"
          [class.active-link]="activePath() === '/dashboard'"
        >
          Home
        </a>
        <a
          routerLink="/members"
          [class.active-link]="activePath().startsWith('/members')"
        >
          Members
        </a>
        @if (canViewMasterData){
          <a
            routerLink="/master-data"
            [class.active-link]="activePath().startsWith('/master-data')"
          >
            Master Data
          </a>
        }
        <a
          routerLink="/profile"
          [class.active-link]="activePath().startsWith('/profile')"
        >
          Profile
        </a>


        <button
          type="button"
          class="theme-toggle"
          (click)="toggleTheme()"
          aria-label="Toggle theme"
        >
          {{ themeLabel }}
        </button>

        <button type="button" class="logout-link" style="color: red;" (click)="logout()">Log Out</button>
      </div>
    </nav>
  `,
  styles: [
    `
      .nav-bar {
        position: sticky;
        top: 0;
        z-index: 1000;

        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: 1rem;
        padding: 1rem 1.5rem;
        border-radius: 1rem;
        background: var(--ibom-surface);
        box-shadow: 0 10px 30px rgba(15, 23, 42, 0.08);
        margin: 1rem auto;
        max-width: 1200px;
        border: 1px solid var(--ibom-border);
      }

      .brand {
        font-weight: 700;
        font-size: 1.1rem;
        color: var(--ibom-text);
        text-decoration: none;
      }

      .nav-links {
        display: flex;
        gap: 1rem;
        flex-wrap: wrap;
        align-items: center;
      }

      .nav-links a,
      .nav-links .logout-link {
        color: var(--ibom-muted);
        text-decoration: none;
        font-weight: 600;
        background: transparent;
        border: none;
        cursor: pointer;
        font: inherit;
        padding: 0;
      }

      .nav-links a:hover,
      .nav-links .logout-link:hover {
        color: var(--ibom-primary);
      }

      .nav-links a.active-link {
        color: #fff;
        background: var(--ibom-primary);
        padding: 0.45rem 0.7rem;
        border-radius: 0.65rem;
        border: 1px solid var(--ibom-primary);
      }


      .theme-toggle {
        border-radius: 0.65rem;
        padding: 0.55rem 0.85rem;
        border: 1px solid var(--ibom-border);
        background: transparent;
        color: var(--ibom-muted);
        font-weight: 700;
        cursor: pointer;
        transition: background-color 160ms ease, border-color 160ms ease, color 160ms ease;
      }

      .theme-toggle:hover {
        background: rgba(37, 99, 235, 0.08);
        border-color: rgba(37, 99, 235, 0.35);
        color: var(--ibom-primary);
      }

      .theme-toggle:focus-visible {
        outline: none;
        box-shadow: 0 0 0 4px var(--ibom-ring);
      }
    `
  ]
})
export class NavigationComponent {
  private readonly themeService = inject(ThemeService);
  private readonly router = inject(Router);
  private readonly authService = inject(AuthService);

  protected readonly activePath = signal('');

  constructor() {
    // sync initial active link
    this.activePath.set(this.router.url);

    this.router.events
      .pipe(filter((e): e is NavigationEnd => e instanceof NavigationEnd))
      .subscribe(() => this.activePath.set(this.router.url));
  }


  get canViewMasterData(): boolean {
    return this.authService.isAdminOrManager();
  }

  get themeLabel(): string {
    return this.themeService.getTheme() === 'dark' ? '☀️' : '🌙';
  }

  toggleTheme(): void {
    this.themeService.toggleTheme();
  }

  logout(): void {
    this.authService.logout();
  }
}

