import { Component, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { AuthService } from '../../core/auth.service';

@Component({
  selector: 'app-forgot-password',
  standalone: true,
  imports: [CommonModule, FormsModule],
  template: `
    <section class="page form-page">
      <div class="form-header">
        <h1>Forgot Password</h1>
        <p>Enter your email to receive a verification code.</p>
      </div>

      <form class="auth-form" *ngIf="step === 1" (ngSubmit)="onSendCode()">
        <label>
          Email
          <input
            type="email"
            placeholder="Enter your FPT/FSoft email"
            [(ngModel)]="email"
            name="email"
            [class.field-invalid]="submitted && !!emailError()"
          />
        </label>

        <div class="field-error" *ngIf="submitted && emailError()">
          {{ emailError() }}
        </div>

        <button type="submit" [disabled]="isLoading()">Send code</button>
      </form>

      <div class="info-message" *ngIf="message()">
        {{ message() }}
      </div>

      <form class="auth-form" *ngIf="step >= 2" (ngSubmit)="onVerifyCode()">
        <label>
          Verification Code
          <input
            type="text"
            placeholder="Enter verification code"
            [(ngModel)]="verificationCode"
            name="verificationCode"
            [class.field-invalid]="submitted && !!verificationCodeError()"
          />
        </label>

        <div class="field-error" *ngIf="submitted && verificationCodeError()">
          {{ verificationCodeError() }}
        </div>

        <button type="submit" [disabled]="isLoading()">Verify Code</button>
      </form>

      <form class="auth-form" *ngIf="isCodeVerified()" (ngSubmit)="onResetPassword()">
        <label class="password-field">
          New Password
          <div class="password-input-wrapper">
            <input
              [type]="showPassword() ? 'text' : 'password'"
              placeholder="Enter new password"
              [(ngModel)]="newPassword"
              name="newPassword"
              (focus)="passwordRequirementsShown.set(true)"
              (input)="passwordRequirementsShown.set(true)"
              [class.field-invalid]="submitted && !isPasswordValid()"
            />
            <button type="button" class="eye-button" (click)="toggleShowPassword()" aria-label="Toggle password visibility">
              {{ showPassword() ? 'Hide' : 'Show' }}
            </button>
          </div>
        </label>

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

        <label class="password-field">
          Confirm Password
          <div class="password-input-wrapper">
            <input
              [type]="showConfirmPassword() ? 'text' : 'password'"
              placeholder="Confirm new password"
              [(ngModel)]="confirmPassword"
              name="confirmPassword"
              [class.field-invalid]="submitted && !!confirmPasswordError()"
            />
            <button type="button" class="eye-button" (click)="toggleShowConfirmPassword()" aria-label="Toggle confirm password visibility">
              {{ showConfirmPassword() ? 'Hide' : 'Show' }}
            </button>
          </div>
        </label>

        <div class="field-error" *ngIf="submitted && passwordError()">
          {{ passwordError() }}
        </div>

        <div class="field-error" *ngIf="submitted && confirmPasswordError()">
          {{ confirmPasswordError() }}
        </div>

        <button type="submit" [disabled]="isLoading()">Reset Password</button>
      </form>

      <div class="success-message" *ngIf="successMessage()">
        {{ successMessage() }}
      </div>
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

      .info-message {
        color: #0f172a;
        background-color: #dbeafe;
        padding: 0.75rem;
        border-radius: 0.5rem;
        font-size: 0.95rem;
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
export class ForgotPasswordComponent {
  email = '';
  verificationCode = '';
  newPassword = '';
  confirmPassword = '';
  showPassword = signal(false);
  showConfirmPassword = signal(false);
  passwordRequirementsShown = signal(false);
  submitted = false;
  isLoading = signal(false);
  message = signal('');
  successMessage = signal('');
  step = 1;
  isCodeVerified = signal(false);
  private sentCode = '';
  private sentCodeTimestamp = 0;
  private attempts: number[] = [];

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

  emailError(): string {
    if (!this.email.trim()) {
      return 'Email is required';
    }
    if (!this.isEmailValid()) {
      return 'Email must be a valid @fpt.com or @fsoft.com address';
    }
    return '';
  }

  verificationCodeError(): string {
    if (!this.verificationCode.trim()) {
      return 'Verification code is required';
    }
    return '';
  }

  passwordLengthValid(): boolean {
    return this.newPassword.length >= 8;
  }

  passwordUppercaseValid(): boolean {
    return /[A-Z]/.test(this.newPassword);
  }

  passwordLowercaseValid(): boolean {
    return /[a-z]/.test(this.newPassword);
  }

  passwordDigitValid(): boolean {
    return /\d/.test(this.newPassword);
  }

  passwordSpecialCharValid(): boolean {
    return /[!@#$%^&*()_+\-=[\]{};':"\\|,.<>/?]/.test(this.newPassword);
  }

  passwordError(): string {
    if (!this.isPasswordValid()) {
      return 'Password does not meet required criteria';
    }
    return '';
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

  confirmPasswordError(): string {
    if (!this.confirmPassword.trim()) {
      return 'Confirm Password is required';
    }
    if (this.newPassword !== this.confirmPassword) {
      return 'Passwords do not match';
    }
    return '';
  }

  private recordAttempt() {
    const now = Date.now();
    const windowStart = now - 60 * 60 * 1000;
    this.attempts = this.attempts.filter((timestamp) => timestamp >= windowStart);
    this.attempts.push(now);
  }

  private isRateLimited(): boolean {
    const now = Date.now();
    const windowStart = now - 60 * 60 * 1000;
    this.attempts = this.attempts.filter((timestamp) => timestamp >= windowStart);
    return this.attempts.length >= 5;
  }

  private generateCode(): string {
    return Math.floor(100000 + Math.random() * 900000).toString();
  }

  onSendCode() {
    this.submitted = true;
    this.successMessage.set('');
    this.message.set('');

    const emailError = this.emailError();
    if (emailError) {
      return;
    }

    if (this.isRateLimited()) {
      this.message.set('Too many requests. Please try again later.');
      return;
    }

    this.recordAttempt();
    this.isLoading.set(true);

    this.authService.forgotPassword(this.email.trim()).subscribe({
      next: (response) => {
        this.isLoading.set(false);
        this.step = 2;
        if (response?.code) {
          // Use server-provided code (backend generated and stored in DB)
          this.sentCode = response.code;
          this.sentCodeTimestamp = Date.now();
          this.message.set('Verification code sent. Please check your email.');
        } else {
          // Server did not return the code — surface message but do not set a local code
          this.message.set(response?.message || 'If the email exists, a verification code has been sent.');
        }
      },
      error: (error) => {
        this.isLoading.set(false);
        this.message.set(error?.error?.message || 'Unable to request verification code. Please try again later.');
      },
    });
  }

  onVerifyCode() {
    this.submitted = true;
    this.successMessage.set('');
    this.message.set('');

    const codeError = this.verificationCodeError();
    if (codeError) {
      this.message.set(codeError);
      return;
    }

    if (!this.sentCode) {
      this.message.set('Verification code is not available. Please request a new code.');
      return;
    }

    const now = Date.now();
    const expiresAt = this.sentCodeTimestamp + 5 * 60 * 1000;
    if (now > expiresAt) {
      this.message.set('Verification code is expired');
      return;
    }

    if (this.verificationCode !== this.sentCode) {
      this.message.set('Invalid verification code');
      return;
    }

    this.isCodeVerified.set(true);
    this.step = 3;
    this.message.set('Verification code verified. Please enter a new password.');
    this.submitted = false;
  }

  onResetPassword() {
    this.submitted = true;
    this.message.set('');
    this.successMessage.set('');

    const passwordError = this.passwordError();
    const confirmError = this.confirmPasswordError();

    if (passwordError || confirmError) {
      this.message.set(passwordError || confirmError);
      return;
    }

    this.isLoading.set(true);

    this.authService.resetPassword(this.sentCode, this.newPassword).subscribe({
      next: (response) => {
        this.isLoading.set(false);
        this.successMessage.set(response.message || 'Password reset successful');
        this.isCodeVerified.set(false);
        this.step = 1;
        this.email = '';
        this.verificationCode = '';
        this.newPassword = '';
        this.confirmPassword = '';
        this.sentCode = '';
        setTimeout(() => this.router.navigate(['/login']), 2000);
      },
      error: (error) => {
        this.isLoading.set(false);
        const message =
          error?.error?.message || 'Unable to reset password. Please try again.';
        this.message.set(message);
      },
    });
  }
}
