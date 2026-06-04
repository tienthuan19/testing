import { Component, OnInit, signal, OnDestroy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule, ReactiveFormsModule, FormBuilder, FormGroup, Validators } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { Subject } from 'rxjs';
import { takeUntil } from 'rxjs/operators';
import { AuthService } from '../../core/auth.service';
import { ProfileService } from '../../core/services/profile.service';
import { ToastService } from '../../core/services/toast.service';
import { UserInfoResponse } from '../../models/auth.model';
import { CreateProfileRequest, CreateProfileResponse } from '../../models/profile.model';

@Component({
  selector: 'app-profile',
  standalone: true,
  imports: [CommonModule, FormsModule, ReactiveFormsModule],
  template: `
    <div class="toast-container">
      <div
        *ngFor="let toast of toastService.toasts()"
        class="toast"
        [class]="'toast-' + toast.type"
      >
        {{ toast.message }}
      </div>
    </div>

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
          <div class="info-row" *ngIf="createdProfile()?.userProfile?.profilename">
            <span class="label">Profile Name:</span>
            <span class="value">{{ createdProfile()?.userProfile?.profilename }}</span>
          </div>
          <div class="info-row" *ngIf="createdProfile()?.userProfile?.createdAt">
            <span class="label">Created At:</span>
            <span class="value">{{ createdProfile()?.userProfile?.createdAt | date: 'short': 'UTC+7' }}</span>
          </div>
          <div class="info-row" *ngIf="createdProfile()?.userProfile?.updatedAt">
            <span class="label">Updated At:</span>
            <span class="value">{{ createdProfile()?.userProfile?.updatedAt | date: 'short': 'UTC+7' }}</span>
          </div>
           <p class="success-message">Profile successfully created!</p>
        </div>
      </div>

      <div class="profile-section">
        <h2>My Profiles</h2>
        <button type="button" class="btn-primary" (click)="loadUserProfiles()">
          Refresh Profiles
        </button>
        <div *ngIf="isLoadingProfiles()" class="loading">
          Loading profiles...
        </div>
        <div *ngIf="!isLoadingProfiles() && userProfiles().length === 0" class="info-card">
          <p class="message">No profiles created yet.</p>
        </div>
        <div *ngIf="!isLoadingProfiles() && userProfiles().length > 0" class="profiles-dropdown">
            <label for="profileSelect" class="label">Select Profile:</label>

            <select
              id="profileSelect"
              class="dropdown"
              [value]="currentProfileId()"
              (change)="onProfileChange($event)"
            >
              <option value="" disabled>Select a profile</option>
              <option
                *ngFor="let profile of userProfiles()"
                [value]="profile.id"
              >
                {{ profile.profilename || profile.name }}
              </option>
            </select>
          </div>
        </div>


      <div class="profile-section" *ngIf="currentProfileId()">
        <h2>About</h2>
        <div *ngIf="!profileContextLoading()['about'] && !aboutForm?.value?.firstname && !aboutForm?.value?.lastname && !aboutForm?.value?.title" class="loading">
          Loading about information...
        </div>


        <div *ngIf="profileContextLoading()['about']" class="loading">
          <div class="spinner"></div>
          Loading about information...
        </div>

        <div *ngIf="!profileContextLoading()['about']" class="info-card">
          <form [formGroup]="aboutForm" (ngSubmit)="saveAbout()" class="form">




            <div class="form-group">
              <label>First name</label>
              <input type="text" formControlName="firstname" placeholder="Enter first name" />
            </div>

            <div class="form-group">
              <label>Last name</label>
              <input type="text" formControlName="lastname" placeholder="Enter last name" />
            </div>

            <div class="form-group">
              <label>Title</label>
              <input type="text" formControlName="title" placeholder="Enter title" />
            </div>

            <div class="form-group">
              <label>Years of Experience</label>
              <input type="number" formControlName="yearsOfExperience" min="0" placeholder="Enter years of experience" />
            </div>

            <div class="form-group">
              <label>Characteristic description</label>
              <textarea formControlName="characteristicDescription" rows="4" placeholder="Enter characteristic description"></textarea>
            </div>

            <div class="form-group">
              <label>Technical description</label>
              <textarea formControlName="technicalDescription" rows="4" placeholder="Enter technical description"></textarea>
            </div>

            <div class="modal-actions" style="justify-content: flex-start;">
              <button type="submit" class="btn-primary" [disabled]="isLoading()">
                {{ isLoading() ? 'Saving...' : 'Save' }}
              </button>
            </div>
          </form>

          <div *ngIf="aboutSaveError()" class="error-message">{{ aboutSaveError() }}</div>
          <div *ngIf="aboutSaveSuccess()" class="success-message">{{ aboutSaveSuccess() }}</div>
        </div>
      </div>


      <div class="profile-section" *ngIf="currentProfileId()">
        <h2>Education</h2>
        <div *ngIf="profileContextLoading()['education']" class="loading">
          <div class="spinner"></div>
          Loading education...
        </div>
        <div
          *ngIf="!profileContextLoading()['education'] && profileContextData()['education']?.length === 0"
          class="info-card"
        >
          <p class="message">No data yet. Click "+" to add.</p>
        </div>
        <div *ngIf="!profileContextLoading()['education'] && profileContextData()['education']?.length > 0">
          <div *ngFor="let item of profileContextData()['education']" class="info-card">
            <p>{{ item }}</p>
          </div>
        </div>
      </div>

      <div class="profile-section" *ngIf="currentProfileId()">
        <h2>Language</h2>
        <div *ngIf="profileContextLoading()['language']" class="loading">
          <div class="spinner"></div>
          Loading languages...
        </div>
        <div
          *ngIf="!profileContextLoading()['language'] && profileContextData()['language']?.length === 0"
          class="info-card"
        >
          <p class="message">No data yet. Click "+" to add.</p>
        </div>
        <div *ngIf="!profileContextLoading()['language'] && profileContextData()['language']?.length > 0">
          <div *ngFor="let item of profileContextData()['language']" class="info-card">
            <p>{{ item }}</p>
          </div>
        </div>
      </div>

      <div class="profile-section" *ngIf="currentProfileId()">
        <h2>Certificate</h2>
        <div *ngIf="profileContextLoading()['certificate']" class="loading">
          <div class="spinner"></div>
          Loading certificates...
        </div>
        <div
          *ngIf="!profileContextLoading()['certificate'] && profileContextData()['certificate']?.length === 0"
          class="info-card"
        >
          <p class="message">No data yet. Click "+" to add.</p>
        </div>
        <div *ngIf="!profileContextLoading()['certificate'] && profileContextData()['certificate']?.length > 0">
          <div *ngFor="let item of profileContextData()['certificate']" class="info-card">
            <p>{{ item }}</p>
          </div>
        </div>
      </div>

      <div class="profile-section" *ngIf="currentProfileId()">
        <h2>Project</h2>
        <div *ngIf="profileContextLoading()['project']" class="loading">
          <div class="spinner"></div>
          Loading projects...
        </div>
        <div
          *ngIf="!profileContextLoading()['project'] && profileContextData()['project']?.length === 0"
          class="info-card"
        >
          <p class="message">No data yet. Click "+" to add.</p>
        </div>
        <div *ngIf="!profileContextLoading()['project'] && profileContextData()['project']?.length > 0">
          <div *ngFor="let item of profileContextData()['project']" class="info-card">
            <p>{{ item }}</p>
          </div>
        </div>
      </div>

      <div class="profile-section" *ngIf="currentProfileId()">
        <h2>Skills</h2>
        <div *ngIf="profileContextLoading()['skills']" class="loading">
          <div class="spinner"></div>
          Loading skills...
        </div>
        <div
          *ngIf="!profileContextLoading()['skills'] && profileContextData()['skills']?.length === 0"
          class="info-card"
        >
          <p class="message">No data yet. Click "+" to add.</p>
        </div>
        <div *ngIf="!profileContextLoading()['skills'] && profileContextData()['skills']?.length > 0">
          <div *ngFor="let item of profileContextData()['skills']" class="info-card">
            <p>{{ item }}</p>
          </div>
        </div>
      </div>
    </section>
  `,
  styles: [
    `
      .dropdown {
        padding: 8px;
        border-radius: 8px;
        width: 100%;
        margin-top: 8px;
      }
      .toast-container {
        position: fixed;
        top: 1rem;
        right: 1rem;
        z-index: 2000;
        display: flex;
        flex-direction: column;
        gap: 0.75rem;
        pointer-events: none;
      }

      .toast {
        padding: 1rem 1.5rem;
        border-radius: 0.5rem;
        font-weight: 500;
        box-shadow: 0 4px 12px rgba(0, 0, 0, 0.15);
        animation: slideIn 0.3s ease-out;
        pointer-events: auto;
      }

      @keyframes slideIn {
        from {
          transform: translateX(400px);
          opacity: 0;
        }
        to {
          transform: translateX(0);
          opacity: 1;
        }
      }

      .toast-success {
        background: #dcfce7;
        color: #166534;
        border: 1px solid #86efac;
      }

      .toast-error {
        background: #fee2e2;
        color: #991b1b;
        border: 1px solid #fca5a5;
      }

      .toast-info {
        background: #dbeafe;
        color: #0c4a6e;
        border: 1px solid #93c5fd;
      }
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

      .profile-item {
        cursor: pointer;
      }

      .profile-item.selected .info-card {
        border-color: #2563eb;
        background: #f0f9ff;
        box-shadow: 0 4px 12px rgba(37, 99, 235, 0.15);
      }

      .spinner {
        display: inline-block;
        width: 20px;
        height: 20px;
        border: 3px solid #e2e8f0;
        border-top-color: #2563eb;
        border-radius: 50%;
        animation: spin 0.8s linear infinite;
        margin-right: 0.5rem;
        vertical-align: middle;
      }

      @keyframes spin {
        to {
          transform: rotate(360deg);
        }
      }
    `
  ]
})
export class ProfileComponent implements OnInit, OnDestroy {
  currentUser = signal<UserInfoResponse | null>(null);
  createdProfile = signal<CreateProfileResponse | null>(null);
  userProfiles = signal<any[]>([]);
  currentProfileId = signal<string | null>(null);
  currentProfileName = signal<string>('');
  profileContextLoading = signal<Record<string, boolean>>({
    about: false,
    education: false,
    language: false,
    certificate: false,
    project: false,
    skills: false,
  });
  profileContextData = signal<Record<string, any>>({
    about: {},
    education: [],
    language: [],
    certificate: [],
    project: [],
    skills: [],
  });
  profileNameForm: FormGroup;
  aboutForm: FormGroup;
  createFlow = signal<'idle' | 'options' | 'blank' | 'copy' | 'confirm'>('idle');
  profileNameError = signal('');
  confirmationMessage = signal('');
  isLoading = signal(false);
  isLoadingProfiles = signal(false);
  errorMessage = signal('');
  successMessage = signal('');
  aboutSaveError = signal('');
  aboutSaveSuccess = signal('');

  private readonly destroy$ = new Subject<void>();

  constructor(
    private readonly authService: AuthService,
    private readonly profileService: ProfileService,
    public readonly toastService: ToastService,
    private readonly activatedRoute: ActivatedRoute,
    private readonly router: Router,
    private readonly fb: FormBuilder
  ) {
    this.profileNameForm = this.fb.group({
      profileName: ['', [Validators.required, Validators.minLength(3)]],
    });

    this.aboutForm = this.fb.group({
      profilename: [''],
      firstname: ['', [Validators.required]],
      lastname: ['', [Validators.required]],
      title: ['', [Validators.required]],
      yearsOfExperience: [0, [Validators.required, Validators.min(0)]],
      characteristicDescription: ['', [Validators.required]],
      technicalDescription: ['', [Validators.required]],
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

    // Handle route parameter for deep linking
    this.activatedRoute.paramMap.pipe(takeUntil(this.destroy$)).subscribe((params) => {
      const profileId = params.get('profileId');
      if (profileId) {
        this.loadProfileFromUrl(profileId);
      }
    });
  }

  private loadProfileFromUrl(profileId: string): void {
    // Wait for profiles to load first
    if (this.userProfiles().length === 0) {
      setTimeout(() => this.loadProfileFromUrl(profileId), 100);
      return;
    }

    const profile = this.userProfiles().find((p) => p.id === profileId);
    if (!profile) {
      this.toastService.show('Profile not found', 'error');
      this.router.navigate(['/']);
      return;
    }

    this.currentProfileId.set(profileId);
    this.currentProfileName.set(profile.profilename || profile.name || '');
    this.loadProfileSections();
  }

  onProfileChange(event: Event) {
    const selectElement = event.target as HTMLSelectElement;
    const selectedId = selectElement.value;

    const profile = this.userProfiles().find((p) => p.id == selectedId);
    if (profile) {
      this.selectProfile(profile.id, profile.profilename || profile.name);
    }
  }

  selectProfile(profileId: string, profileName: string): void {
    this.currentProfileId.set(profileId);
    this.currentProfileName.set(profileName);
    this.router.navigate(['/profiles', profileId]);
    this.toastService.show(`Switched to profile: ${profileName}`, 'success');
    this.loadProfileSections();
  }

  private loadProfileSections(): void {
    const profileId = this.currentProfileId();
    if (!profileId) return;

    // Load About
    this.profileContextLoading.update((state) => ({ ...state, about: true }));
    this.profileService.getProfileAbout(profileId).subscribe({
      next: (data) => {
        this.profileContextData.update((state) => ({ ...state, about: data }));

        // If backend returns About object with these fields, patch form.
        if (data && typeof data === 'object') {
          this.aboutForm?.patchValue({
            profilename: data.profilename ?? '',
            firstname: data.firstname ?? '',
            lastname: data.lastname ?? '',
            title: data.title ?? '',
            yearsOfExperience: data.yearsOfExperience ?? data.yoe ?? 0,
            characteristicDescription: data.characteristicDescription ?? '',
            technicalDescription: data.technicalDescription ?? '',
          });
        }

        this.profileContextLoading.update((state) => ({ ...state, about: false }));
      },

      error: (err) => {
        console.error('Failed to load about section:', err);
        this.profileContextLoading.update((state) => ({ ...state, about: false }));
      },
    });

    // Load Education
    this.profileContextLoading.update((state) => ({ ...state, education: true }));
    this.profileService.getProfileEducation(profileId).subscribe({
      next: (data) => {
        this.profileContextData.update((state) => ({ ...state, education: data }));
        this.profileContextLoading.update((state) => ({ ...state, education: false }));
      },
      error: (err) => {
        console.error('Failed to load education section:', err);
        this.profileContextLoading.update((state) => ({ ...state, education: false }));
      },
    });

    // Load Language
    this.profileContextLoading.update((state) => ({ ...state, language: true }));
    this.profileService.getProfileLanguage(profileId).subscribe({
      next: (data) => {
        this.profileContextData.update((state) => ({ ...state, language: data }));
        this.profileContextLoading.update((state) => ({ ...state, language: false }));
      },
      error: (err) => {
        console.error('Failed to load language section:', err);
        this.profileContextLoading.update((state) => ({ ...state, language: false }));
      },
    });

    // Load Certificate
    this.profileContextLoading.update((state) => ({ ...state, certificate: true }));
    this.profileService.getProfileCertificate(profileId).subscribe({
      next: (data) => {
        this.profileContextData.update((state) => ({ ...state, certificate: data }));
        this.profileContextLoading.update((state) => ({ ...state, certificate: false }));
      },
      error: (err) => {
        console.error('Failed to load certificate section:', err);
        this.profileContextLoading.update((state) => ({ ...state, certificate: false }));
      },
    });

    // Load Project
    this.profileContextLoading.update((state) => ({ ...state, project: true }));
    this.profileService.getProfileProject(profileId).subscribe({
      next: (data) => {
        this.profileContextData.update((state) => ({ ...state, project: data }));
        this.profileContextLoading.update((state) => ({ ...state, project: false }));
      },
      error: (err) => {
        console.error('Failed to load project section:', err);
        this.profileContextLoading.update((state) => ({ ...state, project: false }));
      },
    });

    // Load Skills
    this.profileContextLoading.update((state) => ({ ...state, skills: true }));
    this.profileService.getProfileSkills(profileId).subscribe({
      next: (data) => {
        this.profileContextData.update((state) => ({ ...state, skills: data }));
        this.profileContextLoading.update((state) => ({ ...state, skills: false }));
      },
      error: (err) => {
        console.error('Failed to load skills section:', err);
        this.profileContextLoading.update((state) => ({ ...state, skills: false }));
      },
    });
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
          this.loadUserProfiles();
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
          this.loadUserProfiles();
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

  // TODO: About saving is wired to updateProfile, because ProfileService currently lacks updateAboutMe.
  saveAbout(): void {

    if (!this.aboutForm || !this.currentProfileId()) return;

    this.aboutSaveError.set('');
    this.aboutSaveSuccess.set('');

    if (this.aboutForm.invalid) {
      this.aboutSaveError.set('Please fill all required About fields.');
      return;
    }

    this.isLoading.set(true);

    const payload = {
      firstName: this.aboutForm.value.firstname,
      lastName: this.aboutForm.value.lastname,
      title: this.aboutForm.value.title,
      yearsOfExperience: Number(this.aboutForm.value.yearsOfExperience),
      characteristicDescription: this.aboutForm.value.characteristicDescription,
      technicalDescription: this.aboutForm.value.technicalDescription,
    };

    // Backend updateAboutMe endpoint isn't implemented in ProfileService currently,
    // so we call updateProfile with current id if available.
    this.profileService.updateProfile(this.currentProfileId() as string, payload as any).subscribe({
      next: () => {
        this.isLoading.set(false);
        this.aboutSaveSuccess.set('About saved successfully.');
        this.loadProfileSections();
      },
      error: (err) => {
        this.isLoading.set(false);
        this.aboutSaveError.set(err?.error?.message || 'Failed to save About.');
      },
    });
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
