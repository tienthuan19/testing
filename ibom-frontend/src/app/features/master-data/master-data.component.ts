import { Component, OnInit, OnDestroy, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule, ReactiveFormsModule, FormBuilder, FormGroup, Validators } from '@angular/forms';
import { Subject } from 'rxjs';
import { takeUntil } from 'rxjs/operators';
import { MasterDataService } from '../../core/services/master-data.service';
import { BaseMasterData, CreateMasterRequest, MasterLanguage, MasterSkill, UpdateMasterRequest } from '../../models/master-data.model';


type MasterTab = 'skills' | 'languages';

@Component({
  selector: 'app-master-data',
  standalone: true,
  imports: [CommonModule, FormsModule, ReactiveFormsModule],
  templateUrl: 'master-data.component.html',
  styleUrls: ['master-data.component.css']
})
export class MasterDataComponent implements OnInit, OnDestroy {
  masterSkillsList = signal<MasterSkill[]>([]);
  masterLanguagesList = signal<MasterLanguage[]>([]);

  activeTab = signal<MasterTab>('skills');

  masterDataForm: FormGroup;
  showAddForm = signal(false);
  isLoading = signal(false);
  errorMessage = signal('');
  successMessage = signal('');

  private destroy$ = new Subject<void>();

  constructor(
    private masterDataService: MasterDataService,
    private fb: FormBuilder
  ) {
    this.masterDataForm = this.fb.group({
      name: ['', [Validators.required, Validators.minLength(2)]]
    });
  }

  ngOnInit(): void {
    this.loadActiveTabData();
  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }

  activeList(): BaseMasterData[] {
    return this.activeTab() === 'skills'
      ? this.masterSkillsList()
      : this.masterLanguagesList();
  }

  setTab(tab: MasterTab): void {
    if (this.activeTab() === tab) return;

    this.activeTab.set(tab);
    this.showAddForm.set(false);
    this.masterDataForm.reset();
    this.errorMessage.set('');
    this.successMessage.set('');
    this.loadActiveTabData();
  }

  refreshMasterData(): void {
    this.loadActiveTabData();
  }

  private loadActiveTabData(): void {
    if (this.activeTab() === 'skills') {
      this.loadMasterSkills();
    } else {
      this.loadMasterLanguages();
    }
  }

  private loadMasterSkills(): void {
    this.isLoading.set(true);
    this.errorMessage.set('');

    this.masterDataService
      .getMasterSkillsList()
      .pipe(takeUntil(this.destroy$))
      .subscribe({
        next: (response: MasterSkill[]) => {
          this.isLoading.set(false);
          this.masterSkillsList.set(response);
        },
        error: (error: any) => {
          this.isLoading.set(false);
          console.error('Failed to load skills:', error);
          this.errorMessage.set(error?.error?.message || 'Failed to load skills');
        }
      });
  }

  private loadMasterLanguages(): void {
    this.isLoading.set(true);
    this.errorMessage.set('');

    this.masterDataService
      .getMasterLanguageList()
      .pipe(takeUntil(this.destroy$))
      .subscribe({
        next: (response: MasterLanguage[]) => {
          this.isLoading.set(false);
          this.masterLanguagesList.set(response);
        },
        error: (error: any) => {
          this.isLoading.set(false);
          console.error('Failed to load languages:', error);
          this.errorMessage.set(error?.error?.message || 'Failed to load languages');
        }
      });
  }

  toggleAddForm(): void {
    this.showAddForm.update((value) => !value);
    if (!this.showAddForm()) {
      this.masterDataForm.reset();
      this.errorMessage.set('');
      this.successMessage.set('');
    }
  }

  onAddMasterData(): void {
    if (!this.masterDataForm.valid) {
      this.errorMessage.set('Please fill in the required field(s)');
      return;
    }

    this.isLoading.set(true);
    this.errorMessage.set('');
    this.successMessage.set('');

    const request: CreateMasterRequest = this.masterDataForm.value;

    const create$ =
      this.activeTab() === 'skills'
        ? this.masterDataService.createMasterSkills(request)
        : this.masterDataService.createMasterLanguages(request);

    create$
      .pipe(takeUntil(this.destroy$))
      .subscribe({
        next: () => {
          this.isLoading.set(false);
          this.successMessage.set(`New ${this.activeTab() === 'skills' ? 'skill' : 'language'} added successfully!`);
          this.masterDataForm.reset();
          setTimeout(() => {
            this.showAddForm.set(false);
            this.successMessage.set('');
            this.loadActiveTabData();
          }, 1000);
        },
        error: (error: any) => {
          this.isLoading.set(false);
          console.error('Add master data error:', error);
          this.errorMessage.set(error?.error?.message || 'Failed to add master data');
        }
      });
  }

  showEditForm = signal(false);
  editId = signal<number | null>(null);

  deleteConfirmBoxOpen = signal(false);
  deleteConfirmId = signal<number | null>(null);

  toggleEditForm(): void {
    this.showEditForm.update((v) => !v);
    if (!this.showEditForm()) {
      this.editId.set(null);
      this.masterDataForm.reset();
      this.errorMessage.set('');
      this.successMessage.set('');
    }

    // if opening edit mode, close add mode
    if (this.showEditForm() === true) {
      this.showAddForm.set(false);
    }
  }

  onEditMasterData(data: BaseMasterData): void {
    if (!data?.id) return;

    this.errorMessage.set('');
    this.successMessage.set('');

    this.editId.set(Number(data.id));
    this.masterDataForm.patchValue({ name: data.name });

    this.showEditForm.set(true);
    this.showAddForm.set(false);
  }

  onUpdateMasterData(): void {
    if (this.editId() == null) {
      this.errorMessage.set('Invalid id');
      return;
    }

    if (!this.masterDataForm.valid) {
      this.errorMessage.set('Please fill in the required field(s)');
      return;
    }

    this.isLoading.set(true);
    this.errorMessage.set('');
    this.successMessage.set('');

    const request: UpdateMasterRequest = this.masterDataForm.value;
    const id = this.editId() as number;

    const update$ =
      this.activeTab() === 'skills'
        ? this.masterDataService.updateMasterSkills(id, request)
        : this.masterDataService.updateMasterLanguages(id, request);

    update$
      .pipe(takeUntil(this.destroy$))
      .subscribe({
        next: () => {
          this.isLoading.set(false);
          this.showEditForm.set(false);
          this.editId.set(null);
          this.successMessage.set(`Updated successfully!`);
          this.masterDataForm.reset();

          setTimeout(() => {
            this.successMessage.set('');
            this.loadActiveTabData();
          }, 1000);
        },
        error: (error: any) => {
          this.isLoading.set(false);
          console.error('Update master data error:', error);
          this.errorMessage.set(error?.error?.message || 'Failed to update master data');
        },
      });
  }



  confirmDelete(): void {
    const id = this.deleteConfirmId();
    if (id == null) return;

    this.isLoading.set(true);
    this.errorMessage.set('');

    const delete$ =
      this.activeTab() === 'skills'
        ? this.masterDataService.deleteMasterSkill(id)
        : this.masterDataService.deleteMasterLanguage(id);

    delete$
      .pipe(takeUntil(this.destroy$))
      .subscribe({
        next: () => {
          this.isLoading.set(false);
          this.deleteConfirmBoxOpen.set(false);
          this.deleteConfirmId.set(null);
          this.successMessage.set('Deleted successfully');
          setTimeout(() => {
            this.successMessage.set('');
            this.loadActiveTabData();
          }, 1000);
        },
        error: (error: any) => {
          this.isLoading.set(false);
          console.error('Delete error:', error);
          this.errorMessage.set(error?.error?.message || 'Failed to delete');
        },
      });
  }

  onDeleteMasterData(id: number): void {
    const parsedId = Number(id);
    if (Number.isNaN(parsedId)) {
      this.errorMessage.set('Invalid id');
      return;
    }

    this.deleteConfirmId.set(parsedId);
    this.deleteConfirmBoxOpen.set(true);
  }

}

