import { Component, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { AuthService } from '../../core/auth.service';

@Component({
  selector: 'app-register',
  standalone: true,
  imports: [CommonModule, FormsModule],
  template: `
    <section class="page form-page">
      <div class="form-header">
        <h1>Create account</h1>
        <p>Register with your FPT/FSoft email and a secure password.</p>
      </div>

      <form class="auth-form" (ngSubmit)="onRegister()">
        <label>
          Email
          <input
            type="email"
            placeholder="Enter your FPT/FSoft email"
            [(ngModel)]="email"
            name="email"
            [class.field-invalid]="submitted && !isEmailValid()"
          />
        </label>

        <div class="field-error" *ngIf="submitted && emailError()">
          {{ emailError() }}
        </div>

        <label>
          Username
          <input
            type="text"
            placeholder="Enter your username"
            [(ngModel)]="username"
            name="username"
            [class.field-invalid]="submitted && !username"
          />
        </label>
        <div class="field-error" *ngIf="submitted && usernameError()">
          {{ usernameError() }}
        </div>

        <label>
          Password
            <input
              [type]="showPassword() ? 'text' : 'password'"
              placeholder="Enter your password"
              [(ngModel)]="password"
              (focus)="passwordRequirementsShown.set(true)"
              (input)="passwordRequirementsShown.set(true)"
              name="password"
              [class.field-invalid]="submitted && !isPasswordValid()"
            />
        </label>

        <div class="field-error" *ngIf="submitted && passwordError()">
          {{ passwordError() }}
        </div>

        <div class="password-requirements" *ngIf="passwordRequirementsShown()">
          <p class="requirements-title">Password requirements</p>
          <ul>
            <li [class.valid]="passwordLengthValid()">
              <span>{{ passwordLengthValid() ? '✓' : '○' }}</span>
              At least 8 characters
            </li>
            <li [class.valid]="passwordUppercaseValid()">
              <span>{{ passwordUppercaseValid() ? '✓' : '○' }}</span>
              At least 1 uppercase letter
            </li>
            <li [class.valid]="passwordLowercaseValid()">
              <span>{{ passwordLowercaseValid() ? '✓' : '○' }}</span>
              At least 1 lowercase letter
            </li>
            <li [class.valid]="passwordDigitValid()">
              <span>{{ passwordDigitValid() ? '✓' : '○' }}</span>
              At least 1 digit
            </li>
            <li [class.valid]="passwordSpecialCharValid()">
              <span>{{ passwordSpecialCharValid() ? '✓' : '○' }}</span>
              At least 1 special character, for example !@#$%^&*()
            </li>
          </ul>
        </div>

        <label>
          Confirm Password
            <input
              [type]="showConfirmPassword() ? 'text' : 'password'"
              placeholder="Confirm your password"
              [(ngModel)]="confirmPassword"
              name="confirmPassword"
              [class.field-invalid]="submitted && confirmPasswordError()"
            />
        </label>

        <div class="field-error" *ngIf="submitted && confirmPasswordError()">
          {{ confirmPasswordError() }}
        </div>

        <label>
          Verification Code
          <input
            type="text"
            placeholder="Enter verification code sent to your email"
            [(ngModel)]="verificationCode"
            name="verificationCode"
          />
        </label>

        <div class="field-error" *ngIf="statusIsError() && statusMessage()">
          {{ statusMessage() }}
        </div>
        <div class="success-message" *ngIf="!statusIsError() && statusMessage()">
          {{ statusMessage() }}
        </div>

        <button type="submit" [disabled]="isLoading()">Register</button>
      </form>
    </section>
  `,
  styles: [
    `
      .page {
        max-width: 520px;
        margin: 0 auto;
        padding: 2rem;
      }

      .form-header {
        text-align: center;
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

      input.field-invalid {
        border-color: #dc2626;
        box-shadow: 0 0 0 3px rgba(254, 226, 226, 0.5);
      }

      .password-field {
        position: relative;
      }

      .password-input-wrapper {
        display: grid;
        grid-template-columns: 1fr auto;
        gap: 0.5rem;
      }

      .eye-button {
        border: none;
        background: #e2e8f0;
        border-radius: 0.75rem;
        padding: 0 0.75rem;
        cursor: pointer;
        font-weight: 700;
        color: #111827;
      }

      .password-requirements {
        padding: 1rem;
        border-radius: 0.75rem;
        background: #f8fafc;
        border: 1px solid #e2e8f0;
      }

      .requirements-title {
        margin: 0 0 0.75rem;
        color: #0f172a;
        font-size: 0.95rem;
        font-weight: 700;
      }

      .password-requirements ul {
        list-style: none;
        padding: 0;
        margin: 0;
        display: grid;
        gap: 0.5rem;
      }

      .password-requirements li {
        display: flex;
        align-items: center;
        gap: 0.5rem;
        color: #475569;
      }

      .password-requirements li.valid {
        color: #15803d;
      }

      .field-error {
        color: #dc2626;
        background-color: #fee2e2;
        padding: 0.75rem;
        border-radius: 0.5rem;
        font-size: 0.9rem;
      }

      .success-message {
        color: #166534;
        background-color: #dcfce7;
        padding: 0.75rem;
        border-radius: 0.5rem;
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
    `
  ]
})
export class RegisterComponent {
  email = '';
  username = '';
  password = '';
  confirmPassword = '';
  verificationCode = '';
  showPassword = signal(false);
  showConfirmPassword = signal(false);
  passwordRequirementsShown = signal(false);
  submitted = false;
  isLoading = signal(false);
  statusMessage = signal('');
  statusIsError = signal(false);

  constructor(private readonly authService: AuthService, private readonly router: Router) {}

  toggleShowPassword() {
    this.showPassword.update((value) => !value);
  }

  toggleShowConfirmPassword() {
    this.showConfirmPassword.update((value) => !value);
  }

  isEmailValid(): boolean {
    return /^[A-Za-z0-9._%+-]+@(fpt\.com|fsoft\.com)$/.test(this.email.trim());
  }

  passwordLengthValid(): boolean {
    return this.password.length >= 8;
  }

  passwordUppercaseValid(): boolean {
    return /[A-Z]/.test(this.password);
  }

  passwordLowercaseValid(): boolean {
    return /[a-z]/.test(this.password);
  }

  passwordDigitValid(): boolean {
    return /\d/.test(this.password);
  }

  passwordSpecialCharValid(): boolean {
    return /[!@#$%^&*()_+\-=[\]{};':"\\|,.<>/?]/.test(this.password);
  }

  isPasswordValid(): boolean {
    return (
      this.passwordLengthValid() &&
      this.passwordUppercaseValid() &&
      this.passwordLowercaseValid() &&
      this.passwordDigitValid() &&
      this.passwordSpecialCharValid()
    );
  }

  usernameError(): string {
    if (!this.username.trim()) {
      return 'Username is required';
    }
    return '';
  }

  emailError(): string {
    if (!this.email.trim()) {
      return 'Email is required';
    }
    if (!this.isEmailValid()) {
      return 'Email must be a valid @fpt.com or @fsoft.com address';
    }
    return '';
  }

  passwordError(): string {
    if (!this.isPasswordValid()) {
      return 'Password does not meet required criteria';
    }
    return '';
  }



  confirmPasswordError(): string {
    if (!this.confirmPassword.trim()) {
      return 'Confirm Password is required';
    }
    if (this.password !== this.confirmPassword) {
      return 'Passwords do not match';
    }
    return '';
  }

  onRegister() {
    this.submitted = true;
    this.statusMessage.set('');
    this.statusIsError.set(false);

    const emailError = this.emailError();
    const usernameError = this.usernameError();
    const passwordError = this.passwordError();
    const confirmPasswordError = this.confirmPasswordError();

    if (emailError || usernameError || passwordError || confirmPasswordError) {
      this.statusMessage.set(emailError || usernameError || passwordError || confirmPasswordError);
      this.statusIsError.set(true);
      return;
    }

    this.isLoading.set(true);

    this.authService
      .register(this.email.trim(), this.username.trim(), this.password, this.verificationCode.trim())
      .subscribe({
        next: (response) => {
          this.isLoading.set(false);
          this.statusMessage.set(response.message || 'Registration successful');
          this.statusIsError.set(false);
          setTimeout(() => this.router.navigate(['/login']), 2000);
        },
        error: (error) => {
          this.isLoading.set(false);
          const message =
            error?.error?.message || 'Registration failed. Please try again.';
          this.statusMessage.set(message);
          this.statusIsError.set(true);
        },
      });
  }
}
