import { Component, OnInit, signal, OnDestroy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule, ReactiveFormsModule, FormBuilder, FormGroup, Validators } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { Subject } from 'rxjs';
import { takeUntil } from 'rxjs/operators';
import { AuthService } from '../../core/services/auth.service';
import { ProfileService } from '../../core/services/profile.service';
import { ToastService } from '../../core/services/toast.service';
import { MasterDataService } from '../../core/services/master-data.service';
import { UserInfoResponse } from '../../models/auth.model';
import { forkJoin, of } from 'rxjs';
import { switchMap } from 'rxjs/operators';
import {
  CreateProfileRequest,
  CreateProfileResponse,
  UpdateAboutMeRequest,
  ViewProfileResponse,
  UpdateProfileEducationRequest,
  CreateProfileEducationRequest,
  CreateProfileLanguageRequest,
  UpdateProfileLanguageRequest,
  LanguageLevel,
  ProfileLanguageResponse,
} from '../../models/profile.model';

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

  // Certificate UI state
  certificateForm!: FormGroup;
  certificateFormOpen = signal(false);
  certificateSaveError = signal('');
  certificateSaveSuccess = signal('');
  certificateSaveLoading = signal(false);
  editingCertificate = signal<any | null>(null);

  languageForm!: FormGroup;
  languageFormOpen = signal(false);
  languageSaveError = signal('');
  languageSaveSuccess = signal('');
  languageSaveLoading = signal(false);
  editingLanguage = signal<ProfileLanguageResponse | null>(null);

  masterLanguages = signal<Array<{ id: number; name: string }>>([]);
  languageLevels: LanguageLevel[] = ['INTERMEDIATE', 'BEGINNER', 'NATIVE', 'ADVANCED'];

  // Skills UI state
  skillsForm!: FormGroup;
  skillsFormOpen = signal(false);
  skillsSaveError = signal('');
  skillsSaveSuccess = signal('');
  skillsSaveLoading = signal(false);
  editingSkill = signal<any | null>(null);

  masterSkills = signal<Array<{ id: number; name: string }>>([]);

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

  // ================= PROJECT UI =================
  projectForm!: FormGroup;
  projectFormOpen = signal(false);
  projectSaveError = signal('');
  projectSaveSuccess = signal('');
  projectSaveLoading = signal(false);
  editingProject = signal<any | null>(null);

  masterProgrammingLanguages = signal<Array<{ id: number; name: string }>>([]);
  masterTools = signal<Array<{ id: number; name: string }>>([]);

  selectedProgrammingLanguages = signal<number[]>([]);
  selectedTools = signal<number[]>([]);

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

  private readonly initCertificateForm = () => {
    this.certificateForm = this.fb.group({
      id: [null],
      name: ['', [Validators.required]],
      issueDate: ['', [Validators.required]],
    });
  };

  private readonly initProjectForm = () => {
    this.projectForm = this.fb.group({
      id: [null],
      name: ['', [Validators.required]],
      description: ['', [Validators.required]],
      startDate: [''],
      endDate: [''],
      isCompleted: [false],
      position: ['', [Validators.required]],
      teamSize: [0, [Validators.required, Validators.min(0)]],
      responsibilities: ['', [Validators.required]],
      programmingLanguageId: [null],
      toolId: [null],
    });
  };

  constructor(
    private readonly authService: AuthService,
    private readonly profileService: ProfileService,
    public readonly toastService: ToastService,
    private readonly masterDataService: MasterDataService,
    private readonly activatedRoute: ActivatedRoute,
    private readonly router: Router,
    private readonly fb: FormBuilder
  ) {
    this.initEducationForm();
    this.initCertificateForm();
    this.initProjectForm(); // Safe initialization here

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

    this.languageForm = this.fb.group({
      id: [null],
      languageId: [null, [Validators.required]],
      level: [null, [Validators.required]],
    });

    this.skillsForm = this.fb.group({
      id: [null],
      skillId: [null, [Validators.required]],
      experienceYears: [0, [Validators.required, Validators.min(0)]],
      lastUsed: ['', [Validators.required]],
    });
  }

  ngOnInit(): void {
    this.authService.currentUser$
      .pipe(takeUntil(this.destroy$))
      .subscribe((user) => {
        if (user) {
          this.currentUser.set(user);
          this.loadUserProfiles();
        }
      });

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

    this.activatedRoute.paramMap.pipe(takeUntil(this.destroy$)).subscribe((params) => {
      const profileId = params.get('profileId');
      if (profileId) {
        this.loadProfileFromUrl(profileId);
      }
    });
  }

  private loadProfileFromUrl(profileId: string): void {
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

  private loadLanguagesMasterIfNeeded(): void {
    if (this.masterLanguages().length > 0) return;

    this.masterDataService.getMasterLanguageList().subscribe({
      next: (list) => {
        this.masterLanguages.set(
          (list ?? []).map((l) => ({ id: l.id, name: l.name }))
        );
      },
      error: (err) => console.error('Failed to load master languages:', err),
    });
  }

  private loadSkillsMasterIfNeeded(): void {
    if (this.masterSkills().length > 0) return;

    this.masterDataService.getMasterSkillsList().subscribe({
      next: (list) => {
        this.masterSkills.set(
          (list ?? []).map((s) => ({ id: s.id, name: s.name }))
        );
      },
      error: (err) => console.error('Failed to load master skills:', err),
    });
  }

  openLanguageFormNew(): void {
    if (!this.currentProfileId()) return;

    this.loadLanguagesMasterIfNeeded();
    this.languageSaveError.set('');
    this.languageSaveSuccess.set('');
    this.editingLanguage.set(null);
    this.languageFormOpen.set(true);
    this.languageForm.reset({ id: null, languageId: null, level: null });
  }

  openSkillFormNew(): void {
    if (!this.currentProfileId()) return;

    this.loadSkillsMasterIfNeeded();
    this.skillsSaveError.set('');
    this.skillsSaveSuccess.set('');
    this.editingSkill.set(null);
    this.skillsFormOpen.set(true);
    this.skillsForm.reset({
      id: null,
      skillId: null,
      experienceYears: 0,
      lastUsed: '',
    });
  }

  editSkill(item: any): void {
    if (!item) return;

    this.skillsSaveError.set('');
    this.skillsSaveSuccess.set('');
    this.loadSkillsMasterIfNeeded();

    this.editingSkill.set(item);
    this.skillsFormOpen.set(true);

    this.skillsForm.patchValue({
      id: item.skillId ?? null,
      skillId: item.skillId ?? null,
      experienceYears: item.experienceYears ?? 0,
      lastUsed: item.lastUsed ?? '',
    });
  }

  saveSkill(): void {
    if (!this.currentProfileId()) return;

    this.skillsSaveError.set('');
    this.skillsSaveSuccess.set('');

    if (!this.skillsForm || this.skillsForm.invalid) {
      this.skillsSaveError.set('Please fill all required Skill fields.');
      return;
    }

    const profileId = this.currentProfileId() as string;
    const raw = this.skillsForm.value;

    const payload = {
      skillId: Number(raw.skillId),
      experienceYears: Number(raw.experienceYears),
      lastUsed: raw.lastUsed,
    };

    const editingSkillId = this.editingSkill()?.skillId
      ? Number(this.editingSkill()?.skillId)
      : null;

    this.skillsSaveLoading.set(true);

    const request$ = editingSkillId
      ? this.profileService.updateSkill(profileId, editingSkillId, payload as any)
      : this.profileService.createSkill(profileId, payload as any);

    request$.subscribe({
      next: () => {
        this.skillsSaveLoading.set(false);
        this.skillsSaveSuccess.set('Skill saved successfully.');
        this.skillsFormOpen.set(false);
        this.editingSkill.set(null);
        this.loadProfileSections();
      },
      error: (err) => {
        this.skillsSaveLoading.set(false);
        this.skillsSaveError.set(err?.error?.message || 'Failed to save skill.');
      },
    });
  }

  deleteSkill(item: any): void {
    if (!this.currentProfileId() || !item?.skillId) return;

    const profileId = this.currentProfileId() as string;
    const skillId = Number(item.skillId);

    this.skillsSaveError.set('');
    this.skillsSaveSuccess.set('');
    this.skillsSaveLoading.set(true);

    this.profileService.deleteSkill(profileId, skillId).subscribe({
      next: () => {
        this.skillsSaveLoading.set(false);
        this.toastService.show('Skill deleted', 'success');
        this.loadProfileSections();
      },
      error: (err) => {
        this.skillsSaveLoading.set(false);
        this.skillsSaveError.set(err?.error?.message || 'Failed to delete skill.');
      },
    });
  }

  editLanguage(item: ProfileLanguageResponse): void {
    this.languageSaveError.set('');
    this.languageSaveSuccess.set('');
    this.loadLanguagesMasterIfNeeded();

    this.editingLanguage.set(item ?? null);
    this.languageFormOpen.set(true);

    if (!item) return;

    this.languageForm.patchValue({
      id: item.langId,
      languageId: item.langId,
      level: item.level,
    });
  }

  saveLanguage(): void {
    if (!this.currentProfileId()) return;

    this.languageSaveError.set('');
    this.languageSaveSuccess.set('');

    if (!this.languageForm || this.languageForm.invalid) {
      this.languageSaveError.set('Please select language and level.');
      return;
    }

    const profileId = this.currentProfileId() as string;
    const raw = this.languageForm.value;

    const payload: CreateProfileLanguageRequest = {
      languageId: Number(raw.languageId),
      level: raw.level as LanguageLevel,
    };

    const editingId = raw.id ? Number(raw.id) : null;

    this.languageSaveLoading.set(true);

    const request$ = editingId
      ? this.profileService.updateLanguage(profileId, editingId, payload as unknown as UpdateProfileLanguageRequest)
      : this.profileService.createLanguage(profileId, payload);

    request$.subscribe({
      next: () => {
        this.languageSaveLoading.set(false);
        this.languageSaveSuccess.set('Language saved successfully.');
        this.languageFormOpen.set(false);
        this.editingLanguage.set(null);
        this.loadProfileSections();
      },
      error: (err) => {
        this.languageSaveLoading.set(false);
        this.languageSaveError.set(err?.error?.message || 'Failed to save language.');
      },
    });
  }

  deleteLanguage(item: ProfileLanguageResponse): void {
    if (!this.currentProfileId() || !item?.langId) return;

    const profileId = this.currentProfileId() as string;
    const languageId = Number(item.langId);

    this.languageSaveError.set('');
    this.languageSaveSuccess.set('');
    this.languageSaveLoading.set(true);

    this.profileService.deleteLanguage(profileId, languageId).subscribe({
      next: () => {
        this.languageSaveLoading.set(false);
        this.toastService.show('Language deleted', 'success');
        this.loadProfileSections();
      },
      error: (err) => {
        this.languageSaveLoading.set(false);
        this.languageSaveError.set(err?.error?.message || 'Failed to delete language.');
      },
    });
  }

  openCertificateFormNew(): void {
    if (!this.currentProfileId()) return;

    this.certificateSaveError.set('');
    this.certificateSaveSuccess.set('');
    this.editingCertificate.set(null);
    this.certificateFormOpen.set(true);
    this.certificateForm.reset({ id: null, name: '', issueDate: '' });
  }

  editCertificate(item: any): void {
    if (!item) return;

    this.certificateSaveError.set('');
    this.certificateSaveSuccess.set('');

    this.editingCertificate.set(item ?? null);
    this.certificateFormOpen.set(true);

    this.certificateForm.patchValue({
      id: item.profileID ?? item.id ?? null,
      name: item.name ?? '',
      issueDate: item.issueDate ? String(item.issueDate).slice(0, 10) : '',
    });
  }

  saveCertificate(): void {
    if (!this.currentProfileId()) return;

    this.certificateSaveError.set('');
    this.certificateSaveSuccess.set('');

    if (!this.certificateForm || this.certificateForm.invalid) {
      this.certificateSaveError.set('Please fill all required Certificate fields.');
      return;
    }

    const profileId = this.currentProfileId() as string;
    const raw = this.certificateForm.value;

    const payload = {
      name: raw.name,
      issueDate: raw.issueDate ? new Date(raw.issueDate).toISOString() : new Date().toISOString(),
    };

    const editingIdRaw = this.editingCertificate()?.profileID ?? this.editingCertificate()?.id ?? raw.id;
    const editingId = editingIdRaw ? Number(editingIdRaw) : null;

    this.certificateSaveLoading.set(true);

    const request$ = editingId
      ? this.profileService.updateCertificate(profileId, editingId, payload as any)
      : this.profileService.createCertificate(profileId, payload as any);

    request$.subscribe({
      next: () => {
        this.certificateSaveLoading.set(false);
        this.certificateSaveSuccess.set('Certificate saved successfully.');
        this.certificateFormOpen.set(false);
        this.editingCertificate.set(null);
        this.loadProfileSections();
      },
      error: (err) => {
        this.certificateSaveLoading.set(false);
        this.certificateSaveError.set(err?.error?.message || 'Failed to save certificate.');
      },
    });
  }

  deleteCertificate(item: any): void {
    if (!this.currentProfileId() || !item) return;

    const profileId = this.currentProfileId() as string;
    const certificateIdRaw = item.profileID ?? item.id;
    const certificateId = certificateIdRaw ? Number(certificateIdRaw) : null;

    if (!certificateId) return;

    this.certificateSaveError.set('');
    this.certificateSaveSuccess.set('');
    this.certificateSaveLoading.set(true);

    this.profileService.deleteCertificate(profileId, certificateId).subscribe({
      next: () => {
        this.certificateSaveLoading.set(false);
        this.toastService.show('Certificate deleted', 'success');
        this.loadProfileSections();
      },
      error: (err) => {
        this.certificateSaveLoading.set(false);
        this.certificateSaveError.set(err?.error?.message || 'Failed to delete certificate.');
      },
    });
  }

  deleteEducation(item: any): void {
    if (!this.currentProfileId() || !item?.id) return;

    const profileId = this.currentProfileId() as string;
    const educationId = Number(item.id);

    this.educationSaveError.set('');
    this.educationSaveSuccess.set('');
    this.educationSaveLoading.set(true);

    this.profileService.deleteEducation(profileId, educationId).subscribe({
      next: () => {
        this.educationSaveLoading.set(false);
        this.toastService.show('Education deleted', 'success');
        this.loadProfileSections();
      },
      error: (err) => {
        this.educationSaveLoading.set(false);
        this.educationSaveError.set(err?.error?.message || 'Failed to delete Education.');
      },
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
      endDate: raw.isCompleted && raw.endDate ? new Date(raw.endDate).toISOString() : undefined,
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

  private readonly loadProgrammingLanguagesMasterIfNeeded = (): void => {
    if (this.masterProgrammingLanguages().length > 0) return;

    this.masterDataService.getMasterProgrammingLanguagesList().subscribe({
      next: (list) => {
        this.masterProgrammingLanguages.set(
          (list ?? []).map((l) => ({ id: l.id, name: l.name }))
        );
      },
      error: (err) => console.error('Failed to load master programming languages:', err),
    });
  };

  private readonly loadToolsMasterIfNeeded = (): void => {
    if (this.masterTools().length > 0) return;

    this.masterDataService.getMasterToolsList().subscribe({
      next: (list) => {
        this.masterTools.set((list ?? []).map((t) => ({ id: t.id, name: t.name })));
      },
      error: (err) => console.error('Failed to load master tools:', err),
    });
  };

  onAddProgrammingLanguage(event: Event): void {
    const selectEl = event.target as HTMLSelectElement;
    const value = selectEl.value;
    if (!value) return;

    const id = Number(value);
    if (Number.isNaN(id)) return;

    if (!this.selectedProgrammingLanguages().includes(id)) {
      this.selectedProgrammingLanguages.set([...this.selectedProgrammingLanguages(), id]);
    }
    selectEl.value = '';
  }

  onRemoveProgrammingLanguage(id: number): void {
    this.selectedProgrammingLanguages.set(
      this.selectedProgrammingLanguages().filter((x) => x !== id)
    );
  }

  onAddTool(event: Event): void {
    const selectEl = event.target as HTMLSelectElement;
    const value = selectEl.value;
    if (!value) return;

    const id = Number(value);
    if (Number.isNaN(id)) return;

    if (!this.selectedTools().includes(id)) {
      this.selectedTools.set([...this.selectedTools(), id]);
    }
    selectEl.value = '';
  }

  onRemoveTool(id: number): void {
    this.selectedTools.set(this.selectedTools().filter((x) => x !== id));
  }

  openProjectFormNew(): void {
    if (!this.currentProfileId()) return;

    this.projectSaveError.set('');
    this.projectSaveSuccess.set('');
    this.editingProject.set(null);

    // Load setup configurations BEFORE shifting the template context
    this.loadProgrammingLanguagesMasterIfNeeded();
    this.loadToolsMasterIfNeeded();

    this.selectedProgrammingLanguages.set([]);
    this.selectedTools.set([]);

    // Wrap state emissions inside a macro task block to keep DOM checks sequential
    setTimeout(() => {
      this.projectForm.reset({
        id: null,
        name: '',
        description: '',
        startDate: '',
        endDate: '',
        isCompleted: false,
        position: '',
        teamSize: 0,
        responsibilities: '',
        programmingLanguageId: null,
        toolId: null,
      });
      this.projectFormOpen.set(true);
    });
  }

  editProject(item: any): void {
    if (!item) return;

    this.projectSaveError.set('');
    this.projectSaveSuccess.set('');

    this.loadProgrammingLanguagesMasterIfNeeded();
    this.loadToolsMasterIfNeeded();

    this.editingProject.set(item);

    const existingLangIds: number[] =
      item.programmingLanguages?.map((x: any) => Number(x.id ?? x.programmingLanguagesId ?? x.progLangId)) ??
      item.programmingLanguageIds ?? [];

    const existingToolIds: number[] =
      item.tools?.map((x: any) => Number(x.id ?? x.toolsId ?? x.toolId)) ?? item.toolIds ?? [];

    this.selectedProgrammingLanguages.set(existingLangIds.filter((v: number) => !Number.isNaN(v)));
    this.selectedTools.set(existingToolIds.filter((v: number) => !Number.isNaN(v)));

    setTimeout(() => {
      this.projectForm.patchValue({
        id: item.projectId ?? item.id ?? null,
        name: item.name ?? '',
        description: item.description ?? '',
        startDate: item.startDate ? String(item.startDate).slice(0, 10) : '',
        endDate: item.endDate ? String(item.endDate).slice(0, 10) : '',
        isCompleted: item.isCompleted ?? false,
        position: item.position ?? '',
        teamSize: item.teamSize ?? 0,
        responsibilities: item.responsibilities ?? '',
        programmingLanguageId: null,
        toolId: null,
      });
      this.projectFormOpen.set(true);
    });
  }

  saveProject(): void {
    if (!this.currentProfileId()) return;

    this.projectSaveError.set('');
    this.projectSaveSuccess.set('');

    if (!this.projectForm || this.projectForm.invalid) {
      this.projectSaveError.set('Please fill all required Project fields.');
      return;
    }

    const profileId = this.currentProfileId() as string;
    const raw = this.projectForm.value;

    const editingProjectIdRaw = raw.id ?? this.editingProject()?.projectId ?? this.editingProject()?.id;
    const editingProjectId = editingProjectIdRaw ? Number(editingProjectIdRaw) : null;

    // Strict numerical sanitization: Reject 0, null, undefined, or NaN completely
    const languageIds: number[] = this.selectedProgrammingLanguages()
      .map((v: number) => Number(v))
      .filter((v: number) => !Number.isNaN(v) && v > 0);

    const toolIds: number[] = this.selectedTools()
      .map((v: number) => Number(v))
      .filter((v: number) => !Number.isNaN(v) && v > 0);

    const projectPayload = {
      name: raw.name,
      description: raw.description,
      isCompleted: !!raw.isCompleted,
      startDate: raw.startDate ? new Date(raw.startDate).toISOString() : new Date().toISOString(),
      endDate: raw.isCompleted && raw.endDate ? new Date(raw.endDate).toISOString() : undefined,
      position: raw.position,
      teamSize: Number(raw.teamSize),
      responsibilities: raw.responsibilities,
    };

    this.projectSaveLoading.set(true);

    const saveProject$ = editingProjectId
      ? this.profileService.updateProject(profileId, editingProjectId, projectPayload as any)
      : this.profileService.createProject(profileId, projectPayload as any);

    saveProject$.pipe(
      switchMap((resp: any) => {
        const projectIdFromResp = editingProjectId ?? resp?.projectId ?? resp?.projectID ?? resp?.id;
        const projectId = projectIdFromResp ? Number(projectIdFromResp) : null;
        
        if (!projectId) {
          throw new Error('Project saved but failed to parse a valid ID from backend response.');
        }

        // Look up historical context records dynamically across alternative typing contexts
        const existingProject: any | undefined = this.profileContextData()['project']?.find(
          (p: any) => Number(p.projectId ?? p.id) === projectId
        );

        // Map language contexts with generic fallbacks
        const existingLangIds: number[] = (existingProject?.programmingLanguages ?? existingProject?.languages ?? [])
          .map((x: any) => Number(x.id ?? x.programmingLanguagesId ?? x.programmingLanguageId ?? x.progLangId))
          .filter((v: number) => !Number.isNaN(v) && v > 0);

        // Map tool contexts with generic fallbacks
        const existingToolIds: number[] = (existingProject?.tools ?? [])
          .map((x: any) => Number(x.id ?? x.toolsId ?? x.toolId))
          .filter((v: number) => !Number.isNaN(v) && v > 0);

        // Construct cleanup streams
        const deleteLangObservables = existingLangIds.map((lid) =>
          this.profileService.deleteProjectProgrammingLanguage(profileId, projectId, lid)
        );
        const deleteToolObservables = existingToolIds.map((tid) =>
          this.profileService.deleteProjectTool(profileId, projectId, tid)
        );

        return forkJoin([
          deleteLangObservables.length ? forkJoin(deleteLangObservables) : of([]),
          deleteToolObservables.length ? forkJoin(deleteToolObservables) : of([])
        ]).pipe(
          switchMap(() => {
            // Build Language Creation Requests
            const createLangObservables = languageIds.map((lid) => {
              const langBody = { programmingLanguagesId: lid };
              console.log('Dispatching Lang Mapping JSON ->', langBody);
              return this.profileService.createProjectProgrammingLanguage(profileId, projectId, langBody as any);
            });

            // Build Tool Creation Requests
            const createToolObservables = toolIds.map((tid) => {
              const toolBody = { toolsId: tid };
              console.log('Dispatching Tool Mapping JSON ->', toolBody);
              return this.profileService.createProjectTool(profileId, projectId, toolBody as any);
            });

            return forkJoin([
              createLangObservables.length ? forkJoin(createLangObservables) : of([]),
              createToolObservables.length ? forkJoin(createToolObservables) : of([])
            ]);
          })
        );
      })
    ).subscribe({
      next: () => {
        this.projectSaveLoading.set(false);
        this.projectSaveSuccess.set('Project and relations updated successfully!');
        this.projectFormOpen.set(false);
        this.editingProject.set(null);
        this.loadProfileSections();
      },
      error: (err) => {
        this.projectSaveLoading.set(false);
        console.error('Cascade Save Exception:', err);
        this.projectSaveError.set(err?.error?.message || err?.message || 'Failed to sync relationship fields.');
      }
    });
  }

  deleteProject(item: any): void {
    if (!this.currentProfileId() || !item) return;

    const profileId = this.currentProfileId() as string;
    const projectIdRaw = item.projectId ?? item.id;
    const projectId = projectIdRaw ? Number(projectIdRaw) : null;
    if (!projectId) return;

    this.projectSaveError.set('');
    this.projectSaveSuccess.set('');
    this.projectSaveLoading.set(true);

    this.profileService.deleteProject(profileId, projectId).subscribe({
      next: () => {
        this.projectSaveLoading.set(false);
        this.toastService.show('Project deleted', 'success');
        this.loadProfileSections();
      },
      error: (err) => {
        this.projectSaveLoading.set(false);
        this.projectSaveError.set(err?.error?.message || 'Failed to delete project.');
      },
    });
  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }
}