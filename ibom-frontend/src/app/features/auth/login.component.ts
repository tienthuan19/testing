import { Component, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { AuthService } from '../../core/auth.service';

@Component({
  selector: 'app-login',
  standalone: true,
  imports: [CommonModule, FormsModule],
  template: `
    <section class="page form-page">
      <div class="login-container">
        <div class="login-box">
          <h1>Login</h1>
          <p>Sign in to access IBOM - CV Management System.</p>
        </div>
      </div>

      <form class="auth-form" (ngSubmit)="onLogin()">
        <label>
          Email
          <input
            type="text"
            placeholder="Email is required"
            [(ngModel)]="email"
            name="email"
          />
        </label>

        <label>
          Password
          <input
            type="password"
            placeholder="Password is required"
            [(ngModel)]="password"
            name="password"
          />
        </label>

        <div class="error-message" *ngIf="errorMessage()">
          {{ errorMessage() }}
        </div>

        <div class="loading" *ngIf="isLoading()">
          Logging in...
        </div>

        <button type="submit" [disabled]="isLoading()">Sign in</button>
      </form>

      <div class="login-actions">
        <button type="button" class="secondary" (click)="router.navigate(['/register'])">
          Create account
        </button>
        <button type="button" class="secondary" (click)="router.navigate(['/forgot-password'])">
          Forgot password?
        </button>
      </div>
    </section>
  `,
  styles: [
    `
      .login-container {
        display: flex;
        justify-content: center;   // horizontal center
        align-items: center;       // vertical center
        height: 10vh;             // full screen height
      }

    .login-box {
        text-align: center;
      }

      .page {
        max-width: 520px;
        margin: 0 auto;
        padding: 2rem;
      }

      .auth-form {
        display: grid;
        gap: 1rem;
        margin-top: 1.5rem;
      }

      label {
        display: grid;
        gap: 0.5rem;
        font-size: 0.95rem;
        font-weight: 600;
      }

      input {
        width: 100%;
        border: 1px solid #d1d5db;
        border-radius: 0.75rem;
        padding: 0.85rem 1rem;
        font-size: 1rem;
      }

      input:disabled {
        background-color: #f3f4f6;
        cursor: not-allowed;
      }

      button {
        width: fit-content;
        border: none;
        border-radius: 0.85rem;
        padding: 0.95rem 1.5rem;
        color: #ffffff;
        background: #2563eb;
        cursor: pointer;
        font-weight: 700;
        transition: background-color 0.3s;
      }

      button:hover:not(:disabled) {
        background-color: #1d4ed8;
      }

      button:disabled {
        background-color: #9ca3af;
        cursor: not-allowed;
      }

      .help-text {
        margin-top: 1.5rem;
        color: #475569;
      }

      .help-text a {
        color: #2563eb;
        text-decoration: none;
      }

      .error-message {
        color: #dc2626;
        background-color: #fee2e2;
        padding: 0.75rem;
        border-radius: 0.5rem;
        font-size: 0.9rem;
      }

      .loading {
        color: #2563eb;
        font-weight: 500;
      }

      .login-actions {
        display: flex;
        justify-content: space-between;
        gap: 0.75rem;
        margin-top: 1rem;
      }

      .login-actions .secondary {
        background: #f3f4f6;
        color: #111827;
        border: 1px solid #d1d5db;
      }

      .login-actions .secondary:hover:not(:disabled) {
        background: #e5e7eb;
      }
    `
  ]
})
export class LoginComponent {
  email = '';
  password = '';
  isLoading = signal(false);
  errorMessage = signal('');

  constructor(private readonly authService: AuthService, public readonly router: Router) { }

  onLogin() {
    if (!this.email || !this.password) {
      this.errorMessage.set('Please enter both email and password');
      return;
    }

    this.isLoading.set(true);
    this.errorMessage.set('');

    this.authService.login(this.email, this.password).subscribe({
      next: (response) => {
        this.isLoading.set(false);
        if (response.accessToken) {
          localStorage.setItem('accessToken', response.accessToken);
          this.router.navigate(['/dashboard']);
        } else {
          this.errorMessage.set(response.message || 'Login failed');
        }
      },
      error: (error) => {
        this.isLoading.set(false);
        console.error('Login error:', error);
        this.errorMessage.set(error.error?.message || 'An error occurred during login');
      }
    });
  }
}

