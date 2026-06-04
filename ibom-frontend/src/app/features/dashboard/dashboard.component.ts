import { Component, OnInit, signal, OnDestroy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';
import { Subject } from 'rxjs';
import { takeUntil } from 'rxjs/operators';
import { AuthService } from '../../core/auth.service';

@Component({
  selector: 'app-dashboard',
  standalone: true,
  imports: [CommonModule, RouterLink],
  template: `
    <section class="page">
      <h1>Home</h1>
      <p>Welcome to IBOM, {{ username() }}!</p>

      <div *ngIf="currentUser()" class="user-info">
        <div class="info-item">
          <span class="label">Email:</span>
          <span class="value">{{ currentUser()?.email }}</span>
        </div>
        <div class="info-item">
          <span class="label">Role:</span>
          <span class="role-badge" [class]="'role-' + currentUser()?.role?.toLowerCase()">
            {{ currentUser()?.role }}
          </span>
        </div>
      </div>

      <div class="cards">
        <div class="card" routerLink="/members">
          <h2>Members</h2>
          <p>Review your active members and team stats.</p>
          <p class="card-action">View →</p>
        </div>
        <div class="card" routerLink="/master-data">
          <h2>Master Data</h2>
          <p>Inspect master lists and reference data.</p>
          <p class="card-action">View →</p>
        </div>
        <div class="card" routerLink="/profile">
          <h2>Profile</h2>
          <p>Manage your profile information.</p>
          <p class="card-action">View →</p>
        </div>
      </div>
    </section>
  `,
  styles: [
    `
      .page {
        display: grid;
        gap: 1.5rem;
      }

      .user-info {
        padding: 1rem;
        border-radius: 0.75rem;
        background: #eff6ff;
        border: 1px solid #bfdbfe;
        display: grid;
        gap: 0.75rem;
      }

      .info-item {
        display: flex;
        gap: 1rem;
        align-items: center;
      }

      .label {
        font-weight: 600;
        min-width: 80px;
        color: #1e40af;
      }

      .value {
        color: #1e3a8a;
      }

      .role-badge {
        display: inline-block;
        padding: 0.25rem 0.75rem;
        border-radius: 0.5rem;
        font-size: 0.875rem;
        font-weight: 600;
        text-transform: uppercase;
      }

      .role-admin {
        background: #fee2e2;
        color: #991b1b;
      }

      .role-manager {
        background: #fef3c7;
        color: #92400e;
      }

      .role-member {
        background: #dcfce7;
        color: #166534;
      }

      .cards {
        display: grid;
        gap: 1rem;
        grid-template-columns: repeat(auto-fit, minmax(280px, 1fr));
      }

      .card {
        padding: 1.5rem;
        border-radius: 1rem;
        background: #f8fafc;
        border: 1px solid #e2e8f0;
        cursor: pointer;
        transition: all 0.3s ease;
      }

      .card:hover {
        background: #f1f5f9;
        border-color: #cbd5e1;
        transform: translateY(-2px);
        box-shadow: 0 4px 6px rgba(0, 0, 0, 0.1);
      }

      .card h2 {
        margin-bottom: 0.75rem;
        color: #1e293b;
      }

      .card p {
        margin: 0;
        color: #64748b;
        font-size: 0.95rem;
      }

      .card-action {
        margin-top: 1rem;
        color: #2563eb;
        font-weight: 600;
      }
    `
  ]
})
export class DashboardComponent implements OnInit, OnDestroy {
  username = signal('User');
  currentUser = signal<any>(null);
  private destroy$ = new Subject<void>();

  constructor(private authService: AuthService) {}

  ngOnInit(): void {
    // Load current user info
    this.authService.currentUser$
      .pipe(takeUntil(this.destroy$))
      .subscribe((user) => {
        if (user) {
          this.username.set(user.username || 'User');
          this.currentUser.set(user);
        }
      });

    // If no user info yet, fetch it
    if (!this.currentUser()) {
      this.authService.getCurrentUser().subscribe({
        next: (user) => {
          this.currentUser.set(user);
          this.username.set(user.username || 'User');
        },
        error: (err) => console.error('Failed to fetch current user:', err),
      });
    }
  }


  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }
}
