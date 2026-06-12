import { Component, OnInit, signal, OnDestroy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule, ReactiveFormsModule, FormBuilder, FormGroup, Validators } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { Subject } from 'rxjs';
import { takeUntil } from 'rxjs/operators';
import { AuthService } from '../../core/services/auth.service';
import { ProfileService } from '../../core/services/profile.service';
import { ToastService } from '../../core/services/toast.service';
import { UserInfoResponse } from '../../models/auth.model';
import {
  CreateProfileRequest,
  CreateProfileResponse,
  UpdateAboutMeRequest,
  ViewProfileResponse,
  UpdateProfileEducationRequest,
  CreateProfileEducationRequest,
} from '../../models/profile.model';

//Tach html, css, ts -> 3 files.

@Component({
  selector: 'app-profile',
  standalone: true,
  imports: [CommonModule, FormsModule, ReactiveFormsModule],
  templateUrl: './profile.component.html',
  styleUrl: './profile.component.css'
})
export class ProfileComponent implements OnInit, OnDestroy {
  currentUser = signal<UserInfoResponse | null>(null);
  createdProfile = signal<CreateProfileResponse | null>(null);
  userProfiles = signal<any[]>([]);
  currentProfileId = signal<string | null>(null);
  currentProfileName = signal<string>('');

  educationForm!: FormGroup;
  educationFormOpen = signal(false);
  educationSaveError = signal('');
  educationSaveSuccess = signal('');

  editingEducation = signal<any | null>(null);

  educationSaveLoading = signal(false);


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

  private readonly initEducationForm = () => {
    this.educationForm = this.fb.group({
      id: [null],
      schoolname: ['', [Validators.required]],
      degree: ['', [Validators.required]],
      fieldOfStudy: ['', [Validators.required]],
      isCompleted: [false],
      startDate: [''],
      endDate: [''],
    });
  };


  // Backward-compatible stubs (UI template already references these)
  // NOTE: keep only one implementation of each method (avoids TS2393 duplicate members).
  constructor(

    private readonly authService: AuthService,
    private readonly profileService: ProfileService,
    public readonly toastService: ToastService,
    private readonly activatedRoute: ActivatedRoute,
    private readonly router: Router,
    private readonly fb: FormBuilder
  ) {
    this.initEducationForm();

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
    // Re-create form model when (re)loading profile sections
    // so the template always has a valid FormGroup instance.
    // (prevents template errors during the first render)
    this.initEducationForm();

    const profileId = this.currentProfileId();
    if (!profileId) return;

    this.profileContextLoading.set({
      about: true,
      education: true,
      language: true,
      certificate: true,
      project: true,
      skills: true,
    });

    this.profileService.getProfileView(profileId).subscribe({
      next: (view: ViewProfileResponse) => {
        this.profileContextData.update((state) => ({
          ...state,
          about: view,
          education: view.educations ?? [],
          language: view.languages ?? [],
          certificate: view.certificates ?? [],
          project: view.projects ?? [],
          skills: view.skills ?? [],
        }));

        this.aboutForm.patchValue({
          firstname: view.firstname ?? '',
          lastname: view.lastname ?? '',
          title: view.title ?? '',
          yearsOfExperience: view.yearsOfExperience ?? 0,
          characteristicDescription: view.characteristicDescription ?? '',
          technicalDescription: view.technicalDescription ?? '',
        });

        this.profileContextLoading.set({
          about: false,
          education: false,
          language: false,
          certificate: false,
          project: false,
          skills: false,
        });
      },
      error: (err) => {
        console.error('Failed to load profile view:', err);
        this.profileContextLoading.set({
          about: false,
          education: false,
          language: false,
          certificate: false,
          project: false,
          skills: false,
        });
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

    this.profileService.updateAboutMe(this.currentProfileId() as string, payload as UpdateAboutMeRequest).subscribe({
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

  editEducation(item: any): void {
    this.educationSaveError.set('');
    this.educationSaveSuccess.set('');
    this.editingEducation.set(item ?? null);

    this.educationFormOpen.set(true);

    if (!item) return;

    this.educationForm.patchValue({
      id: item.id,
      schoolname: item.schoolname ?? '',
      degree: item.degree ?? '',
      fieldOfStudy: item.fieldOfStudy ?? '',
      isCompleted: item.isCompleted ?? false,
      startDate: item.startDate ? String(item.startDate).slice(0, 10) : '',
      endDate: item.endDate ? String(item.endDate).slice(0, 10) : '',
    });
  }

  saveEducation(): void {
    if (!this.currentProfileId()) return;

    this.educationSaveError.set('');
    this.educationSaveSuccess.set('');

    if (!this.educationForm || this.educationForm.invalid) {
      this.educationSaveError.set('Please fill all required Education fields.');
      return;
    }

    this.educationSaveLoading.set(true);

    const profileId = this.currentProfileId() as string;
    const raw = this.educationForm.value;

    const payload: CreateProfileEducationRequest = {
      schoolName: raw.schoolname,
      degree: raw.degree,
      fieldOfStudy: raw.fieldOfStudy,
      isCompleted: !!raw.isCompleted,

      startDate: raw.startDate ? new Date(raw.startDate).toISOString() : new Date().toISOString(),

      endDate: raw.isCompleted && raw.endDate
      ? new Date(raw.endDate).toISOString()
      : undefined,

    };

    const editingId = raw.id as number | null;

    const request$ = editingId
      ? this.profileService.updateEducation(profileId, editingId, payload as unknown as UpdateProfileEducationRequest)
      : this.profileService.createEducation(profileId, payload);

    request$.subscribe({
      next: () => {
        this.educationSaveLoading.set(false);
        this.educationSaveSuccess.set('Education saved successfully.');
        this.educationFormOpen.set(false);
        this.editingEducation.set(null);
        this.loadProfileSections();
      },
      error: (err) => {
        this.educationSaveLoading.set(false);
        this.educationSaveError.set(err?.error?.message || 'Failed to save Education.');
      },
    });
  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }
}


