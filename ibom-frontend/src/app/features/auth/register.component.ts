import { Component, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { AuthService } from '../../core/services/auth.service';

@Component({
  selector: 'app-register',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './register.component.html',
  styleUrl: './register.component.css'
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

  verificationCodeError(): string {
    if (!this.verificationCode.trim()){
      return 'Verification code is required'
    }
    return ''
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
    const verificationCodeError = this.verificationCodeError();

    if (emailError || usernameError || passwordError || confirmPasswordError || verificationCodeError) {
      this.statusMessage.set(emailError || usernameError || passwordError || confirmPasswordError || verificationCodeError);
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
