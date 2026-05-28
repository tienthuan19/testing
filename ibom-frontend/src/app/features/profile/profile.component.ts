import { Component, OnInit, signal, OnDestroy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule, ReactiveFormsModule, FormBuilder, FormGroup, Validators } from '@angular/forms';
import { Subject } from 'rxjs';
import { takeUntil } from 'rxjs/operators';
import { AuthService } from '../../core/auth.service';
import { ProfileService } from '../../core/services/profile.service';
import { UserInfoResponse } from '../../models/auth.model';
import { CreateProfileRequest, CreateProfileResponse } from '../../models/profile.model';

@Component({
  selector: 'app-profile',
  standalone: true,
  imports: [CommonModule, FormsModule, ReactiveFormsModule],
  template: `
    <section class="page">
      <h1>Profile</h1>
      <p>Manage your profile information and preferences.</p>

      <div class="profile-section">
        <h2>User Information</h2>
        <div class="info-card" *ngIf="currentUser()">
          <div class="info-row">
            <span class="label">Username:</span>
            <span class="value">{{ currentUser()?.username }}</span>
          </div>
          <div class="info-row">
            <span class="label">Email:</span>
            <span class="value">{{ currentUser()?.email }}</span>
          </div>
          <div class="info-row">
            <span class="label">Role:</span>
            <span class="value">
              <span class="role-badge" [class]="'role-' + currentUser()?.role?.toLowerCase()">
                {{ currentUser()?.role }}
              </span>
            </span>
          </div>
        </div>
        <div *ngIf="!currentUser()" class="loading">
          Loading user information...
        </div>
      </div>

      <div class="profile-section">
        <h2>Create New Profile</h2>
        <form [formGroup]="profileForm" (ngSubmit)="onCreateProfile()" class="form">
          <div class="form-group">
            <label>Profile Name</label>
            <input
              type="text"
              formControlName="name"
              placeholder="Enter profile name"
            />
          </div>

          <div class="form-group">
            <label>Description</label>
            <textarea
              formControlName="description"
              placeholder="Enter profile description"
              rows="4"
            ></textarea>
          </div>

          <div class="error-message" *ngIf="errorMessage()">
            {{ errorMessage() }}
          </div>

          <div class="success-message" *ngIf="successMessage()">
            {{ successMessage() }}
          </div>

          <button
            type="submit"
            [disabled]="!profileForm.valid || isLoading()"
            class="btn-primary"
          >
            {{ isLoading() ? 'Creating...' : 'Create Profile' }}
          </button>
        </form>
      </div>

      <div class="profile-section" *ngIf="createdProfile()">
        <h2>Created Profile</h2>
        <div class="info-card">
          <div class="info-row">
            <span class="label">Profile ID:</span>
            <span class="value">{{ createdProfile()?.id }}</span>
          </div>
          <p class="message">{{ createdProfile()?.message }}</p>
        </div>
      </div>
    </section>
  `,
  styles: [
    `
      .page {
        display: grid;
        gap: 2rem;
      }

      .profile-section {
        padding: 1.5rem;
        border-radius: 1rem;
        background: #f8fafc;
        border: 1px solid #e2e8f0;
      }

      .profile-section h2 {
        margin-top: 0;
        margin-bottom: 1.5rem;
        color: #1e293b;
      }

      .info-card {
        padding: 1rem;
        border-radius: 0.75rem;
        background: white;
        border: 1px solid #e2e8f0;
      }

      .info-row {
        display: flex;
        gap: 2rem;
        padding: 0.75rem 0;
        align-items: center;
      }

      .label {
        font-weight: 600;
        color: #64748b;
        min-width: 120px;
      }

      .value {
        color: #1e293b;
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

      .form {
        display: grid;
        gap: 1rem;
      }

      .form-group {
        display: grid;
        gap: 0.5rem;
      }

      .form-group label {
        font-weight: 600;
        color: #1e293b;
      }

      .form-group input,
      .form-group textarea {
        padding: 0.75rem;
        border: 1px solid #e2e8f0;
        border-radius: 0.5rem;
        font-size: 1rem;
        font-family: inherit;
      }

      .form-group input:focus,
      .form-group textarea:focus {
        outline: none;
        border-color: #2563eb;
        background: #eff6ff;
      }

      .error-message {
        padding: 0.75rem;
        border-radius: 0.5rem;
        background: #fee2e2;
        color: #991b1b;
        font-size: 0.9rem;
      }

      .success-message {
        padding: 0.75rem;
        border-radius: 0.5rem;
        background: #dcfce7;
        color: #166534;
        font-size: 0.9rem;
      }

      .message {
        margin: 0;
        color: #64748b;
      }

      .btn-primary {
        padding: 0.75rem 1.5rem;
        border: none;
        border-radius: 0.5rem;
        background: #2563eb;
        color: white;
        font-weight: 600;
        cursor: pointer;
        transition: background-color 0.3s;
        width: fit-content;
      }

      .btn-primary:hover:not(:disabled) {
        background: #1d4ed8;
      }

      .btn-primary:disabled {
        background: #cbd5e1;
        cursor: not-allowed;
      }

      .loading {
        color: #64748b;
        font-style: italic;
      }
    `
  ]
})
export class ProfileComponent implements OnInit, OnDestroy {
  currentUser = signal<UserInfoResponse | null>(null);
  createdProfile = signal<CreateProfileResponse | null>(null);
  profileForm: FormGroup;
  isLoading = signal(false);
  errorMessage = signal('');
  successMessage = signal('');
  private destroy$ = new Subject<void>();

  constructor(
    private authService: AuthService,
    private profileService: ProfileService,
    private fb: FormBuilder
  ) {
    this.profileForm = this.fb.group({
      name: ['', [Validators.required, Validators.minLength(3)]],
      description: ['', [Validators.required, Validators.minLength(10)]],
    });
  }

  ngOnInit(): void {
    // Subscribe to current user
    this.authService.currentUser$
      .pipe(takeUntil(this.destroy$))
      .subscribe((user) => {
        if (user) {
          this.currentUser.set(user);
        }
      });

    // Load current user if not already loaded
    if (!this.currentUser()) {
      this.authService.getCurrentUser().subscribe({
        next: (user) => this.currentUser.set(user),
        error: (err) => console.error('Failed to load user:', err),
      });
    }
  }

  onCreateProfile(): void {
    if (!this.profileForm.valid) {
      this.errorMessage.set('Please fill in all required fields correctly');
      return;
    }

    this.isLoading.set(true);
    this.errorMessage.set('');
    this.successMessage.set('');

    const request: CreateProfileRequest = this.profileForm.value;

    this.profileService.createProfile(request).subscribe({
      next: (response) => {
        this.isLoading.set(false);
        this.createdProfile.set(response);
        this.successMessage.set('Profile created successfully!');
        this.profileForm.reset();

        // Clear success message after 3 seconds
        setTimeout(() => this.successMessage.set(''), 3000);
      },
      error: (err) => {
        this.isLoading.set(false);
        console.error('Create profile error:', err);
        this.errorMessage.set(
          err.error?.message || 'Failed to create profile. Please try again.'
        );
      },
    });
  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }
}
