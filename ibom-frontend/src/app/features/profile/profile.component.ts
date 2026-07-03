import { Component, OnInit, signal, OnDestroy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule, ReactiveFormsModule, FormBuilder, FormGroup, Validators } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { Observable, Subject } from 'rxjs';
import { takeUntil } from 'rxjs/operators';
import { AuthService } from '../../core/services/auth.service';
import { ProfileService } from '../../core/services/profile.service';
import { CvService } from '../../core/services/cv.service';
import { ToastService } from '../../core/services/toast.service';
import { MasterDataService } from '../../core/services/master-data.service';
import { UserInfoResponse } from '../../models/auth.model';
import { forkJoin, of } from 'rxjs';
import { map, tap } from 'rxjs/operators';
import { ConfirmModalComponent } from '../../shared/confirm-modal.component';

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
  CreateProfileSkillsRequest,
  UpdateProfileSkillsRequest,
  ProfileSkillsResponse,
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
  isMemberProfileView = signal(false);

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
    private readonly cvService: CvService,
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

  minDate!: string;
  maxDate!: string;

  ngOnInit(): void {

    this.isMemberProfileView.set(
      this.router.url.startsWith('/memberprofiles')
    );

    const today = new Date();

    const min = new Date(today);
    min.setFullYear(today.getFullYear() - 100);

    const max = new Date(today);
    max.setFullYear(today.getFullYear() + 100);

    if (this.isMemberProfileView()) {

      this.activatedRoute.queryParams
        .pipe(takeUntil(this.destroy$))
        .subscribe(params => {

          this.currentUser.set({
            username: params['username'],
            email: params['email'],
            role: params['role']
          } as UserInfoResponse);

        });

    } else {

      this.authService.currentUser$
        .pipe(takeUntil(this.destroy$))
        .subscribe(user => {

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
          error: (err) =>
            console.error('Failed to load user:', err),
        });

      } else {

        this.loadUserProfiles();

      }

    }

    this.activatedRoute.paramMap
      .pipe(takeUntil(this.destroy$))
      .subscribe(params => {

        const profileId = params.get('profileId');

        if (profileId) {
          this.loadProfileFromUrl(profileId);
        }

      });
  }

  private loadProfileFromUrl(profileId: string): void {
    this.currentProfileId.set(profileId);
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

  // ================= CV EXPORT =================
  downloadFormat = signal<'pdf' | 'docx'>('pdf');
  downloadModalOpen = signal(false);
  downloadFileFormats = signal<Array<{ id: number; nameFormat: string }>>([]);
  downloadFileFormatId = signal<number | null>(null);
  downloadError = signal('');
  downloadLoading = signal(false);

  openDownloadModal(): void {
    const profileId = this.currentProfileId();
    if (!profileId) return;

    this.downloadError.set('');
    this.downloadModalOpen.set(true);

    // Load master file formats once
    if (this.downloadFileFormats().length === 0) {
      this.masterDataService.getMasterFileFormatsList().subscribe({
        next: (list) => {
          this.downloadFileFormats.set((list ?? []).map((f: any) => ({ id: f.id, nameFormat: f.nameFormat })));
          const first = (list ?? [])[0];
          this.downloadFileFormatId.set(first?.id ?? null);
        },
        error: (err) => {
          this.downloadError.set(err?.error?.message || 'Failed to load file formats.');
        }
      });
    } else {
      const first = this.downloadFileFormats()[0];
      this.downloadFileFormatId.set(first?.id ?? null);
    }
  }

  cancelDownloadModal(): void {
    this.downloadModalOpen.set(false);
    this.downloadError.set('');
  }

  setDownloadFormat(format: 'pdf' | 'docx'): void {
    this.downloadFormat.set(format);
  }



      private extractFileName(header: string | null, fallback: string): string {
      console.log(header);
      if (!header) return fallback;

      // ✅ PRIORITY: filename* (UTF-8)
      let match = header.match(/filename\*=UTF-8''([^;]+)/);
      if (match && match[1]) {
        return decodeURIComponent(match[1]);
      }

      // ✅ fallback: filename="..."
      match = header.match(/filename="([^"]+)"/);
      if (match && match[1]) {
        return match[1];
      }

      return fallback;
    }


  downloadCv(): void {
    const profileId = this.currentProfileId();
    if (!profileId) return;

    const fileNameFormatId = this.downloadFileFormatId();
    if (!fileNameFormatId) {
      this.downloadError.set('Please select a file name format.');
      return;
    }

    this.downloadError.set('');
    this.downloadLoading.set(true);

    this.cvService
      .downloadProfile({
        profileId,
        format: this.downloadFormat(),
        fileNameFormatId,
      })
      .subscribe({
        next: (resp) => {
        this.downloadLoading.set(false);
        this.downloadModalOpen.set(false);

        const blob = resp.body as Blob;

        // 🔍 Check if the profile has been previewed yet
        const currentProfileDetails = this.profileContextData()['about'];
        if (currentProfileDetails && !currentProfileDetails.hasPreviewed) { // Adjust casing (hasPreviewed / HasPreviewed) based on your backend model
          this.downloadError.set('You must preview your CV at least once before downloading.');
          return;
        }
        const fileName = this.extractFileName(
          resp.headers.get('Content-Disposition'),
          'FPT_CV.' + this.downloadFormat()
        );

        const url = window.URL.createObjectURL(blob);

        const a = document.createElement('a');
        a.href = url;
        a.download = fileName;

        document.body.appendChild(a);
        a.click();
        a.remove();

        window.URL.revokeObjectURL(url);
      },
        error: (err) => {
          this.downloadLoading.set(false);

          const e = err as any;

          // If Angular couldn't parse JSON (common when responseType='blob'), try to decode text/Blob.
          if (e?.error?.message) {
            this.downloadError.set(e.error.message);
            return;
          }

          if (e?.error instanceof Blob) {
            const blob = e.error as Blob;
            const reader = new FileReader();
            reader.onload = () => {
              try {
                const text = String(reader.result ?? '');
                const parsed = JSON.parse(text);
                this.downloadError.set(parsed?.message || 'Failed to download CV.');
              } catch {
                this.downloadError.set(String(reader.result ?? 'Failed to download CV.'));
              }
            };
            reader.onerror = () => {
              this.downloadError.set('Failed to download CV.');
            };
            reader.readAsText(blob);
            return;
          }

          // Fallbacks
          this.downloadError.set(e?.message || 'Failed to download CV.');
        },
      });
  }

  previewProfile(): void {
    const profileId = this.currentProfileId();
    if (!profileId) return;

    // Backend: GET /api/cv/preview/{profileId} (returns inline PDF)
    this.cvService.previewProfile(profileId).subscribe({
      next: (blob) => {
        const url = window.URL.createObjectURL(blob);
        window.open(url, '_blank');
        // Let browser consume; revoke later
        setTimeout(() => window.URL.revokeObjectURL(url), 60_000);
      },
      error: (err) => {
        const msg = err?.error?.message || err?.message || 'Failed to preview CV.';
        this.toastService.show(msg, 'error');
      },
    });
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

  deleteConfirmOpen = signal(false);
  deleteProfilePendingId = signal<string | null>(null);

  deleteItemConfirmOpen = signal(false);
  deleteItemType = signal<'education' | 'language' | 'skill' | 'project' | 'certificate' | null>(null);
  deleteItemData = signal<any | null>(null);

  openDeleteItemModal(
    type: 'education' | 'language' | 'skill' | 'project' | 'certificate',
    item: any
  ): void {
    this.deleteItemType.set(type);
    this.deleteItemData.set(item);
    this.deleteItemConfirmOpen.set(true);
  }

  confirmDeleteItem(): void {
    const type = this.deleteItemType();
    const item = this.deleteItemData();

    if (!type || !item) return;

    this.deleteItemConfirmOpen.set(false);

    switch (type) {
      case 'education':
        this.deleteEducation(item);
        break;

      case 'language':
        this.deleteLanguage(item);
        break;

      case 'skill':
        this.deleteSkill(item);
        break;

      case 'project':
        this.deleteProject(item);
        break;

      case 'certificate':
        this.deleteCertificate(item);
        break;
    }
  }

  openDeleteProfileModal(): void {
    const profileId = this.currentProfileId();
    if (!profileId) return;
    this.deleteProfilePendingId.set(profileId);
    this.deleteConfirmOpen.set(true);
  }

  confirmDeleteProfile(): void {
    const profileId = this.deleteProfilePendingId();
    if (!profileId) return;

    this.deleteConfirmOpen.set(false);
    this.isLoading.set(true);
    this.profileService.deleteProfile(profileId).subscribe({
      next: () => {
        this.isLoading.set(false);
        this.toastService.show('Profile deleted', 'success');
        this.currentProfileId.set(null);
        this.currentProfileName.set('');
        this.profileContextLoading.set({
          about: false,
          education: false,
          language: false,
          certificate: false,
          project: false,
          skills: false,
        });
        this.profileContextData.set({
          about: {},
          education: [],
          language: [],
          certificate: [],
          project: [],
          skills: [],
        });

        this.loadUserProfiles();
      },
      error: (err) => {
        this.isLoading.set(false);
        this.toastService.show(err?.error?.message || err?.message || 'Failed to delete profile', 'error');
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

    const educationId = item.id ?? item.eduId ?? item.educationId ?? item.educationID ?? null;
    console.log(item);
    this.educationForm.patchValue({
      id: educationId,
      schoolname: item.schoolname ?? '',
      degree: item.degree ?? '',
      fieldOfStudy: item.fieldOfStudy ?? '',
      isCompleted: Boolean(item.completed),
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

    // master skill id
    const masterSkillId = item.skillId;
    // PK of ProfileSkills row (required for PUT /skills/{profileSkillId})
    const profileSkillPk = item.profileSkillId;

    // Keep editing state consistent with backend DTO property names.
    this.editingSkill.set(item);

    this.skillsFormOpen.set(true);

    this.skillsForm.patchValue({
      // store profileSkillId PK in form.id (endpoint identifier)
      id: profileSkillPk ?? null,
      skillId: masterSkillId ?? null,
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

    const profileSkillId = raw.id != null ? Number(raw.id) : null;

    const payload: UpdateProfileSkillsRequest = {
      // backend requires skillId (MasterSkills id)
      skillId: Number(raw.skillId),
      experienceYears: Number(raw.experienceYears),
      lastUsed: raw.lastUsed,
    };


    this.skillsSaveLoading.set(true);

    const request$ =
      profileSkillId && Number.isFinite(profileSkillId)
        ? this.profileService.updateSkill(profileId, profileSkillId, payload)
        : this.profileService.createSkill(profileId, payload as CreateProfileSkillsRequest);


    request$.subscribe({
      next: () => {
        this.skillsSaveLoading.set(false);
        this.skillsSaveSuccess.set('Skill saved successfully.');
        this.skillsFormOpen.set(false);
        this.editingSkill.set(null);
        this.skillsForm.reset({
          id: null,
          skillId: null,
          experienceYears: 0,
          lastUsed: '',
        });
        this.loadProfileSections();
      },
      error: (err) => {
        this.skillsSaveLoading.set(false);
        this.skillsSaveError.set(err?.error?.message || 'Failed to save skill.');
      },
    });
  }


  deleteSkill(item: any): void {
    if (!this.currentProfileId() || !item) return;

    const profileId = this.currentProfileId() as string;

    // Backend expects the ProfileSkills PK (profileSkillId) for update/delete.
    // After server fix, GET skills includes `profileSkillId`.
    const profileSkillId = item.profileSkillId ?? item.id ?? null;
    const skillIdForEndpoint = profileSkillId != null ? Number(profileSkillId) : NaN;

    if (!Number.isFinite(skillIdForEndpoint) || Number.isNaN(skillIdForEndpoint)) {
      console.warn('deleteSkill(): invalid id', { skillIdForEndpoint, profileSkillId, item });
      this.skillsSaveError.set('Invalid skill id for deletion.');
      return;
    }

    this.skillsSaveError.set('');
    this.skillsSaveSuccess.set('');
    this.skillsSaveLoading.set(true);



    this.profileService.deleteSkill(profileId, skillIdForEndpoint).subscribe({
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
      // backend PUT endpoint uses ProfileLanguage PK (langId in UI)
      id: item.profileLangId,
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

    // Backend UpdateProfileLanguageRequest requires languageId + level.
    // Use CreateProfileLanguageRequest type to satisfy existing create/update API overload typing.
    const payload: any = {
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
    if (!this.currentProfileId() || !item) return;

    const profileId = this.currentProfileId() as string;

    const profileLanguageIdRaw = (item as any).profileLangId ??
      (item as any).profileLanguageId ??
      (item as any).id ??
      (item as any).langId;
    const profileLanguageId = Number(profileLanguageIdRaw);


    if (!profileLanguageId || !Number.isFinite(profileLanguageId) || Number.isNaN(profileLanguageId)) {
      console.error('[ProfileComponent] Invalid language id for deletion:', item);
      this.toastService.show('Không tìm thấy mã định danh (ID) hợp lệ để thực hiện xoá ngôn ngữ.', 'error');
      return;
    }

    this.languageSaveError.set('');
    this.languageSaveSuccess.set('');
    this.languageSaveLoading.set(true);

    this.profileService.deleteLanguage(profileId, profileLanguageId).subscribe({
      next: () => {
        this.languageSaveLoading.set(false);
        this.toastService.show('Delete Language Success', 'success');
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
      id: item.certificateId ??
          item.certID ??
          item.certid ?? null,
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

    const editingIdRaw = this.editingCertificate()?.certId ?? this.editingCertificate()?.certificateId ?? this.editingCertificate()?.id ?? raw.id;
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
    console.log('deleteCertificate clicked', { item, currentProfileId: this.currentProfileId() });

    if (!this.currentProfileId() || !item) {
      console.log('deleteCertificate early return: missing profileId or item');
      return;
    }

    const profileId = this.currentProfileId() as string;


    const certificateIdRaw = item.certID;

    const certificateId = certificateIdRaw ? Number(certificateIdRaw) : null;

    console.log('deleteCertificate computed', { profileId, certificateIdRaw, certificateId, item });

    if (!certificateId) {
      console.log('deleteCertificate early return: missing certificateId');
      return;
    }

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
    console.log('deleteEducation clicked', { item, currentProfileId: this.currentProfileId() });

    if (!this.currentProfileId() || !item) {
      console.log('deleteEducation early return: missing profileId or item');
      return;
    }

    const profileId = this.currentProfileId() as string;
    const educationIdRaw = item.educationId ?? item.eduId ?? item.educationID ?? item.id;
    const educationId = educationIdRaw ? Number(educationIdRaw) : null;

    console.log('deleteEducation computed', { profileId, educationIdRaw, educationId });

    if (!educationId) {
      console.log('deleteEducation early return: missing educationId');
      return;
    }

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


  private readonly loadProgrammingLanguagesMasterIfNeeded = (): Observable<any[]> => {
    if (this.masterProgrammingLanguages().length > 0) {
      return of(this.masterProgrammingLanguages());
    }

    return this.masterDataService.getMasterProgrammingLanguagesList().pipe(
      map(list => (list ?? []).map(l => ({ id: l.id, name: l.name }))),
      tap(mapped => this.masterProgrammingLanguages.set(mapped))
    );
  };



  private readonly loadToolsMasterIfNeeded = (): Observable<any[]> => {
    if (this.masterTools().length > 0) {
      return of(this.masterTools());
    }

    return this.masterDataService.getMasterToolsList().pipe(
      map(list => (list ?? []).map(t => ({ id: t.id, name: t.name }))),
      tap(mapped => this.masterTools.set(mapped))
    );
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

  getLangName(id: number): string {
    return this.masterProgrammingLanguages()
      .find(x => x.id === id)?.name ?? '';
  }

  getToolName(id: number): string {
    return this.masterTools()
      .find(x => x.id === id)?.name ?? '';
  }

  editProject(item: any): void {
    if (!item) return;

    this.projectSaveError.set('');
    this.projectSaveSuccess.set('');
    this.editingProject.set(item); // ✅ IMPORTANT

    const existingLangRelations = (item.programmingLanguages ?? [])
      .map((x: any) => ({
        relationId: Number(x.id), // ✅ for DELETE
        masterId: Number(x.programmingLanguagesId) // ✅ for UI + CREATE
      }))
      .filter((x: { relationId: number; masterId: number }) => x.masterId > 0)

    const existingToolRelations = (item.tools ?? [])
      .map((x: any) => ({
        relationId: Number(x.id),     // ✅ for DELETE
        masterId: Number(x.toolsId)   // ✅ for UI + CREATE
      }))
      .filter((x: { relationId: number; masterId: number }) => x.masterId > 0);


    forkJoin([
      this.loadProgrammingLanguagesMasterIfNeeded(),
      this.loadToolsMasterIfNeeded()
    ]).subscribe(() => {

      // ✅ set selected AFTER master loaded
      this.selectedProgrammingLanguages.set(
        existingLangRelations.map((x: { relationId: number; masterId: number }) => x.masterId)
      );
      this.selectedTools.set(
        existingToolRelations.map((x: { relationId: number; masterId: number }) => x.masterId)
      );

      this.projectForm.patchValue({
        id: item.projId ?? item.projectId ?? item.id ?? null,
        name: item.name ?? '',
        description: item.description ?? '',
        startDate: item.startDate ? String(item.startDate).slice(0, 10) : '',
        endDate: item.endDate ? String(item.endDate).slice(0, 10) : '',
        isCompleted: item.isCompleted ?? false,
        position: item.position ?? '',
        teamSize: item.teamSize ?? 0,
        responsibilities: item.responsibilities ?? ''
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

  const projectId = raw.id
    ? Number(raw.id)
    : Number(this.editingProject()?.projId ?? this.editingProject()?.id);

  const languageIds = this.selectedProgrammingLanguages()
    .map(Number)
    .filter(v => v > 0);

  const toolIds = this.selectedTools()
    .map(Number)
    .filter(v => v > 0);

  const payload = {
    name: raw.name,
    description: raw.description,
    isCompleted: !!raw.isCompleted,
    startDate: raw.startDate
      ? new Date(raw.startDate).toISOString()
      : new Date().toISOString(),
    endDate: raw.isCompleted && raw.endDate
      ? new Date(raw.endDate).toISOString()
      : undefined,
    position: raw.position,
    teamSize: Number(raw.teamSize),
    responsibilities: raw.responsibilities
  };

  this.projectSaveLoading.set(true);

  const save$ = projectId
    ? this.profileService.updateProject(profileId, projectId, payload)
    : this.profileService.createProject(profileId, payload);

  save$
    .pipe(
      switchMap((resp: any) => {
        const finalProjectId = projectId || Number(resp?.projectId ?? resp?.id);

        if (!finalProjectId) {
          throw new Error('Invalid project ID');
        }

        const existingProject = this.editingProject();

        const existingLangRelations = (existingProject?.programmingLanguages ?? [])
          .map((x: any) => ({
            relationId: Number(x.id),
            masterId: Number(x.programmingLanguagesId)
          }))
          .filter((x: { relationId: number; masterId: number })  => x.masterId > 0);

        const existingToolRelations = (existingProject?.tools ?? [])
          .map((x: any) => ({
            relationId: Number(x.id),
            masterId: Number(x.toolsId)
          }))
          .filter((x: { relationId: number; masterId: number }) => x.masterId > 0);

        const langToCreate = languageIds.filter(
          id => !existingLangRelations.some((x: { relationId: number; masterId: number }) => x.masterId === id)
        );

        const langToDelete = existingLangRelations.filter(
          (x: { relationId: number; masterId: number }) => !languageIds.includes(x.masterId)
        );

        const toolToCreate = toolIds.filter(
          id => !existingToolRelations.some((x: { relationId: number; masterId: number }) => x.masterId === id)
        );

        const toolToDelete = existingToolRelations.filter(
          (x: { relationId: number; masterId: number }) => !toolIds.includes(x.masterId)
        );

        // ✅ DELETE (relationId)
        const delete$ = forkJoin([
          langToDelete.length
            ? forkJoin(langToDelete.map((x: { relationId: number; masterId: number }) =>
                this.profileService.deleteProjectProgrammingLanguage(
                  profileId,
                  finalProjectId,
                  x.relationId
                )
              ))
            : of([]),

          toolToDelete.length
            ? forkJoin(toolToDelete.map((x: { relationId: number; masterId: number }) =>
                this.profileService.deleteProjectTool(
                  profileId,
                  finalProjectId,
                  x.relationId
                )
              ))
            : of([])
        ]);

        // ✅ CREATE (masterId)
        return delete$.pipe(
          switchMap(() =>
            forkJoin([
              langToCreate.length
                ? forkJoin(langToCreate.map(id =>
                    this.profileService.createProjectProgrammingLanguage(
                      profileId,
                      finalProjectId,
                      { programmingLanguagesId: id }
                    )
                  ))
                : of([]),

              toolToCreate.length
                ? forkJoin(toolToCreate.map(id =>
                    this.profileService.createProjectTool(
                      profileId,
                      finalProjectId,
                      { toolsId: id }
                    )
                  ))
                : of([])
            ])
          )
        );
      })
    )
    .subscribe({
      next: () => {
        this.projectSaveLoading.set(false);
        this.projectSaveSuccess.set('Project saved successfully!');
        this.projectFormOpen.set(false);
        this.editingProject.set(null);
        this.loadProfileSections();
      },
      error: (err) => {
        this.projectSaveLoading.set(false);
        console.error(err);
        this.projectSaveError.set(
          err?.error?.message || err?.message || 'Failed to save project.'
        );
      }
    });
}



  deleteProject(item: any): void {
    if (!this.currentProfileId() || !item) return;

    const profileId = this.currentProfileId() as string;
    const projectId = Number(item.projId);

    if (projectId == null || Number.isNaN(projectId)) {
      console.error('Invalid projectId', item);
      return;
    }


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
