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
        <button type="button" class="btn-primary" (click)="openCreateOptions()">
          Create New Profile
        </button>

        <div class="action-card" *ngIf="createFlow() === 'options'">
          <p>How would you like to create your profile?</p>
          <div class="option-buttons">
            <button type="button" class="btn-secondary" (click)="selectCreateBlank()">
              Create blank
            </button>
            <button type="button" class="btn-secondary" (click)="selectCopyFromExisting()">
              Copy from existed
            </button>
          </div>
        </div>
      </div>

      <div class="modal-backdrop" *ngIf="createFlow() === 'blank' || createFlow() === 'copy'">
        <div class="modal">
          <h3>{{ createFlow() === 'blank' ? 'Create blank profile' : 'Copy from existing' }}</h3>
          <form [formGroup]="profileNameForm" (ngSubmit)="saveProfileName()" class="form">
            <div class="form-group">
              <label>Profile Name</label>
              <input
                type="text"
                formControlName="profileName"
                placeholder="Enter profile name"
                [class.invalid]="profileNameForm.get('profileName')?.invalid && profileNameError()"
              />
              <div class="error-message" *ngIf="profileNameError()">
                {{ profileNameError() }}
              </div>
            </div>

            <div class="hint" *ngIf="createFlow() === 'copy'">
              Copy from existing is not available in this version.
            </div>

            <div class="modal-actions">
              <button type="submit" class="btn-primary" [disabled]="isLoading()">
                {{ isLoading() ? 'Saving...' : 'Save' }}
              </button>
              <button type="button" class="btn-secondary" (click)="cancelCreateProfile()">
                Cancel
              </button>
            </div>
          </form>
        </div>
      </div>

      <div class="modal-backdrop" *ngIf="createFlow() === 'confirm'">
        <div class="modal">
          <p>{{ confirmationMessage() }}</p>
          <div class="modal-actions">
            <button type="button" class="btn-primary" [disabled]="isLoading()" (click)="confirmCreateProfile()">
              Confirm
            </button>
            <button type="button" class="btn-secondary" (click)="cancelConfirm()">
              Cancel
            </button>
          </div>
        </div>
      </div>

      <div class="profile-section" *ngIf="createdProfile()">
        <h2>Created Profile</h2>
        <div class="info-card">
          <div class="info-row">
            <span class="label">Profile ID:</span>
            <span class="value">{{ createdProfile()?.id }}</span>
          </div>
          <div class="info-row" *ngIf="createdProfile()?.userProfile">
            <span class="label">Profile Name:</span>
            <span class="value">{{ createdProfile()?.userProfile?.name }}</span>
          </div>
          <div class="info-row" *ngIf="createdProfile()?.userProfile?.createdAt">
            <span class="label">Created At:</span>
            <span class="value">{{ createdProfile()?.userProfile?.createdAt | date: 'short' }}</span>
          </div>
          <div class="info-row" *ngIf="createdProfile()?.userProfile?.updatedAt">
            <span class="label">Updated At:</span>
            <span class="value">{{ createdProfile()?.userProfile?.updatedAt | date: 'short' }}</span>
          </div>
          <p class="message" *ngIf="createdProfile()?.message">{{ createdProfile()?.message }}</p>
          <p class="success-message">Profile successfully created!</p>
        </div>
      </div>

      <div class="profile-section">
        <h2>My Profiles</h2>
        <div *ngIf="isLoadingProfiles()" class="loading">
          Loading profiles...
        </div>
        <div *ngIf="!isLoadingProfiles() && userProfiles().length === 0" class="info-card">
          <p class="message">No profiles created yet.</p>
        </div>
        <div *ngIf="!isLoadingProfiles() && userProfiles().length > 0" class="profiles-list">
          <div *ngFor="let profile of userProfiles()" class="profile-item">
            <div class="info-card">
              <div class="info-row">
                <span class="label">Profile Name:</span>
                <span class="value">{{ profile.profilename || profile.name }}</span>
              </div>
              <div class="info-row" *ngIf="profile.title">
                <span class="label">Title:</span>
                <span class="value">{{ profile.title }}</span>
              </div>
              <div class="info-row" *ngIf="profile.characteristicDescription || profile.characteristic">
                <span class="label">Summary:</span>
                <span class="value">{{ profile.characteristicDescription || profile.characteristic }}</span>
              </div>
              <div class="info-row" *ngIf="profile.createdAt">
                <span class="label">Created:</span>
                <span class="value">{{ profile.createdAt | date: 'short' }}</span>
              </div>
            </div>
          </div>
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

      .btn-secondary {
        padding: 0.75rem 1.5rem;
        border: 1px solid #cbd5e1;
        border-radius: 0.5rem;
        background: white;
        color: #0f172a;
        font-weight: 600;
        cursor: pointer;
        transition: background-color 0.3s, border-color 0.3s;
        margin-left: 0.75rem;
      }

      .btn-secondary:hover {
        background: #f1f5f9;
        border-color: #94a3b8;
      }

      .btn-primary:disabled {
        background: #cbd5e1;
        cursor: not-allowed;
      }

      .action-card {
        margin-top: 1rem;
        padding: 1rem;
        background: white;
        border: 1px solid #e2e8f0;
        border-radius: 0.75rem;
      }

      .option-buttons {
        display: flex;
        gap: 1rem;
        flex-wrap: wrap;
      }

      .modal-backdrop {
        position: fixed;
        inset: 0;
        background: rgba(15, 23, 42, 0.5);
        display: flex;
        justify-content: center;
        align-items: center;
        padding: 1rem;
        z-index: 1000;
      }

      .modal {
        width: min(500px, 100%);
        padding: 1.5rem;
        border-radius: 1rem;
        background: white;
        box-shadow: 0 20px 50px rgba(15, 23, 42, 0.12);
      }

      .modal-actions {
        display: flex;
        justify-content: flex-end;
        gap: 0.75rem;
        margin-top: 1rem;
      }

      .hint {
        margin-top: 0.75rem;
        color: #475569;
        font-size: 0.95rem;
      }

      input.invalid {
        border-color: #dc2626;
      }

      .loading {
        color: #64748b;
        font-style: italic;
      }

      .profiles-list {
        display: grid;
        gap: 1rem;
      }

      .profile-item {
        border-radius: 0.75rem;
        overflow: hidden;
      }

      .profile-item .info-card {
        border: 2px solid #e2e8f0;
        transition: border-color 0.3s, box-shadow 0.3s;
      }

      .profile-item .info-card:hover {
        border-color: #2563eb;
        box-shadow: 0 4px 12px rgba(37, 99, 235, 0.1);
      }
    `
  ]
})
export class ProfileComponent implements OnInit, OnDestroy {
  currentUser = signal<UserInfoResponse | null>(null);
  createdProfile = signal<CreateProfileResponse | null>(null);
  userProfiles = signal<any[]>([]);
  profileNameForm: FormGroup;
  createFlow = signal<'idle' | 'options' | 'blank' | 'copy' | 'confirm'>('idle');
  profileNameError = signal('');
  confirmationMessage = signal('');
  isLoading = signal(false);
  isLoadingProfiles = signal(false);
  errorMessage = signal('');
  successMessage = signal('');
  private readonly destroy$ = new Subject<void>();

  constructor(
    private readonly authService: AuthService,
    private readonly profileService: ProfileService,
    private readonly fb: FormBuilder
  ) {
    this.profileNameForm = this.fb.group({
      profileName: ['', [Validators.required, Validators.minLength(3)]],
    });
  }

  ngOnInit(): void {
    // Subscribe to current user
    this.authService.currentUser$
      .pipe(takeUntil(this.destroy$))
      .subscribe((user) => {
        if (user) {
          this.currentUser.set(user);
          this.loadUserProfiles();
        }
      });

    // Load current user if not already loaded
    if (!this.currentUser()) {
      this.authService.getCurrentUser().subscribe({
        next: (user) => {
          this.currentUser.set(user);
          this.loadUserProfiles();
        },
        error: (err) => console.error('Failed to load user:', err),
      });
    } else {
      this.loadUserProfiles();
    }
  }

  openCreateOptions(): void {
    this.createFlow.set('options');
    this.profileNameForm.reset();
    this.profileNameError.set('');
    this.errorMessage.set('');
    this.successMessage.set('');
  }

  selectCreateBlank(): void {
    this.createFlow.set('blank');
    this.profileNameForm.reset();
    this.profileNameError.set('');
    this.errorMessage.set('');
  }

  selectCopyFromExisting(): void {
    this.createFlow.set('copy');
    this.profileNameForm.reset();
    this.profileNameError.set('');
    this.errorMessage.set('');
  }

  cancelCreateProfile(): void {
    this.createFlow.set('idle');
    this.profileNameForm.reset();
    this.profileNameError.set('');
    this.errorMessage.set('');
  }

  private buildCreateRequest(confirm = false): CreateProfileRequest {
    return {
      profileName: this.profileNameForm.value.profileName?.trim() || '',
      firstName: '',
      lastName: '',
      title: '',
      yoe: 0,
      characteristic: '',
      technical: '',
      confirmCreation: confirm,
    };
  }

  saveProfileName(): void {
    if (!this.profileNameForm.valid) {
      this.profileNameError.set('Please enter Profile Name.');
      return;
    }

    this.isLoading.set(true);
    this.profileNameError.set('');
    this.errorMessage.set('');

    const request = this.buildCreateRequest(false);

    this.profileService.createProfile(request).subscribe({
      next: (response) => {
        this.isLoading.set(false);

        if (response.userProfile) {
          this.createdProfile.set(response);
          this.successMessage.set('Profile created successfully.');
          this.createFlow.set('idle');
          this.profileNameForm.reset();
          setTimeout(() => this.successMessage.set(''), 3000);
          return;
        }

        if (response.message === 'You already have 5 profiles. Do you want to create another one?') {
          this.confirmationMessage.set(response.message);
          this.createFlow.set('confirm');
          return;
        }

        this.profileNameError.set(response.message || 'Please enter Profile Name.');
      },
      error: (err) => {
        this.isLoading.set(false);
        console.error('Create profile error:', err);
        this.profileNameError.set(
          err.error?.message || 'Failed to create profile. Please try again.'
        );
      },
    });
  }

  confirmCreateProfile(): void {
    this.isLoading.set(true);
    this.profileNameError.set('');
    this.errorMessage.set('');

    const request = this.buildCreateRequest(true);

    this.profileService.createProfile(request).subscribe({
      next: (response) => {
        this.isLoading.set(false);

        if (response.userProfile) {
          this.createdProfile.set(response);
          this.successMessage.set('Profile created successfully.');
          this.createFlow.set('idle');
          this.profileNameForm.reset();
          setTimeout(() => this.successMessage.set(''), 3000);
          return;
        }

        this.profileNameError.set(response.message || 'Failed to create profile.');
        this.createFlow.set('blank');
      },
      error: (err) => {
        this.isLoading.set(false);
        console.error('Confirm profile creation error:', err);
        this.profileNameError.set(
          err.error?.message || 'Failed to create profile. Please try again.'
        );
        this.createFlow.set('blank');
      },
    });
  }

  cancelConfirm(): void {
    this.createFlow.set('blank');
    this.confirmationMessage.set('');
  }

  loadUserProfiles(): void {
    this.isLoadingProfiles.set(true);
    this.profileService.getMyProfiles().subscribe({
      next: (responses) => {
        this.isLoadingProfiles.set(false);
        // Unwrap profiles from GetProfileResponse
        const profiles = responses.map(r => r.profile).filter(p => p !== undefined && p !== null);
        this.userProfiles.set(profiles as any[]);
      },
      error: (err) => {
        this.isLoadingProfiles.set(false);
        console.error('Failed to load profiles:', err);
      },
    });
  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }
}
