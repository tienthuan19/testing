import { Component } from '@angular/core';
import { RouterLink } from '@angular/router';
import { AuthService } from '../core/services/auth.service';

@Component({
  selector: 'app-navigation',
  standalone: true,
  imports: [RouterLink],
  template: `
    <nav class="nav-bar">
      <a class="brand" routerLink="/dashboard">iBOM</a>
      <div class="nav-links">
        <a routerLink="/dashboard">Home</a>
        <a routerLink="/members">Members</a>
        <a routerLink="/master-data">Master Data</a>
        <a routerLink="/profile">Profile</a>
        <button type="button" class="logout-link" (click)="logout()">Log Out</button>
      </div>
    </nav>
  `,
  styles: [
    `
      .nav-bar {
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: 1rem;
        padding: 1rem 1.5rem;
        border-radius: 1rem;
        background: #ffffff;
        box-shadow: 0 10px 30px rgba(15, 23, 42, 0.08);
        margin: 1rem auto;
        max-width: 1200px;
      }

      .brand {
        font-weight: 700;
        font-size: 1.1rem;
        color: #111827;
        text-decoration: none;
      }

      .nav-links {
        display: flex;
        gap: 1rem;
        flex-wrap: wrap;
      }

      .nav-links a,
      .nav-links .logout-link {
        color: #374151;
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
        color: #1d4ed8;
      }
    `
  ]
})
export class NavigationComponent {
  constructor(private readonly authService: AuthService) {}

  logout(): void {
    this.authService.logout();
  }
}
