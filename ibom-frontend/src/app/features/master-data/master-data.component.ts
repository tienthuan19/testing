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
  template: `
    <section class="page">
      <h1>Master Data</h1>
      <p>Manage lookup values and reference data for the application.</p>

      <div class="section-header">
        <div class="tabs">
          <button
            class="tab"
            type="button"
            [class.active]="activeTab() === 'skills'"
            (click)="setTab('skills')"
            [disabled]="isLoading()">
            Skills
          </button>
          <button
            class="tab"
            type="button"
            [class.active]="activeTab() === 'languages'"
            (click)="setTab('languages')"
            [disabled]="isLoading()">
            Languages
          </button>
        </div>

        <div class="section-actions">
          <button class="btn-primary" (click)="toggleAddForm()" [disabled]="isLoading()">
            {{ showAddForm() ? 'Cancel' : '+ Add ' + (activeTab() === 'skills' ? 'Skill' : 'Language') }}
          </button>
          <button class="btn-secondary" (click)="refreshMasterData()" [disabled]="isLoading()">
            Refresh
          </button>
        </div>
      </div>

      <!-- Add Master Data Form -->
      <div class="form-section" *ngIf="showAddForm()">
        <h2>Add New {{ activeTab() === 'skills' ? 'Skill' : 'Language' }}</h2>
        <form [formGroup]="masterDataForm" (ngSubmit)="onAddMasterData()" class="form">


          <div class="form-group">
            <label>Name</label>
            <input type="text" formControlName="name" placeholder="Enter name" />
            <div
              class="error-message"
              *ngIf="masterDataForm.controls['name'].touched && masterDataForm.controls['name'].invalid">
              Name is required (min 2 chars)
            </div>
          </div>

          <div class="error-message" *ngIf="errorMessage()">{{ errorMessage() }}</div>
          <div class="success-message" *ngIf="successMessage()">{{ successMessage() }}</div>

          <button type="submit" [disabled]="!masterDataForm.valid || isLoading()" class="btn-primary">
            {{ isLoading() ? 'Adding...' : 'Add' }}
          </button>
        </form>
      </div>

      <!-- Edit Master Data Modal -->
      <div class="modal-backdrop" *ngIf="showEditForm()">
        <div class="modal">
          <div class="modal-title">Update {{ activeTab() === 'skills' ? 'Skill' : 'Language' }}</div>
          <div class="modal-body">
            <form [formGroup]="masterDataForm" (ngSubmit)="onUpdateMasterData()" class="form">
              <div class="form-group">
                <label>Name</label>
                <input type="text" formControlName="name" placeholder="Enter name" />
                <div
                  class="error-message"
                  *ngIf="masterDataForm.controls['name'].touched && masterDataForm.controls['name'].invalid">
                  Name is required (min 2 chars)
                </div>
              </div>

              <div class="error-message" *ngIf="errorMessage()">{{ errorMessage() }}</div>
              <div class="success-message" *ngIf="successMessage()">{{ successMessage() }}</div>

              <div class="modal-actions" style="margin-top: 1rem;">
                <button type="button" class="btn-secondary" (click)="toggleEditForm()" [disabled]="isLoading()">
                  Cancel
                </button>
                <button type="submit" class="btn-primary" [disabled]="!masterDataForm.valid || isLoading()">
                  {{ isLoading() ? 'Updating...' : 'Update' }}
                </button>
              </div>
            </form>
          </div>
        </div>
      </div>


      <!-- Loading State -->
      <div class="loading-state" *ngIf="isLoading() && activeList().length === 0">

        <p>Loading master data...</p>
      </div>

      <!-- Custom delete confirm box -->
      <div class="modal-backdrop" *ngIf="deleteConfirmBoxOpen()">
        <div class="modal">
          <div class="modal-title">Confirm delete</div>
          <div class="modal-body">
            Are you sure you want to delete this {{ activeTab() === 'skills' ? 'skill' : 'language' }}?
          </div>
          <div class="modal-actions">
            <button class="btn-secondary" type="button" (click)="deleteConfirmBoxOpen.set(false)">Cancel</button>
            <button class="btn-secondary btn-delete" type="button" [disabled]="isLoading()" (click)="confirmDelete()">Delete</button>
          </div>
        </div>
      </div>

      <!-- Master Data List -->
      <div class="table-container" *ngIf="!isLoading() || activeList().length > 0">

        <table class="master-data-table" *ngIf="activeList().length > 0">
          <thead>
            <tr>
              <th>Name</th>
              <th>Created by</th>
              <th>Created at</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            <tr *ngFor="let data of activeList()">
              <td><strong>{{ data.name }}</strong></td>

              <td><strong>{{ data.createdBy }}</strong></td>

              <td><strong>{{ data.createdAt | date:'short' }}</strong></td>

              <td class="actions">
                <button
                  class="btn-small btn-delete"
                  (click)="onDeleteMasterData(data.id)"
                  [disabled]="isLoading()">
                  Delete
                </button>

                <button
                  class="btn-small btn-edit"
                  (click)="onEditMasterData(data)"
                  [disabled]="isLoading()">
                  Update
                </button>

              </td>
            </tr>
          </tbody>
        </table>

        <div class="empty-state" *ngIf="!isLoading() && activeList().length === 0">
          <p>No {{ activeTab() === 'skills' ? 'skills' : 'languages' }} found. Add one to get started.</p>
        </div>
      </div>
    </section>
  `,
  styles: [
    `
      .page {
        display: grid;
        gap: 1.5rem;
      }

      .section-header {
        display: flex;
        gap: 1rem;
        flex-wrap: wrap;
        align-items: center;
        justify-content: space-between;
      }

      .tabs {
        display: flex;
        gap: 0.75rem;
      }

      .tab {
        padding: 0.6rem 1.1rem;
        border-radius: 0.5rem;
        border: 1px solid #d1d5db;
        background: #f3f4f6;
        color: #111827;
        cursor: pointer;
        font-weight: 600;
      }

      .tab.active {
        background: #2563eb;
        border-color: #2563eb;
        color: white;
      }

      .section-actions {
        display: flex;
        gap: 0.75rem;
        flex-wrap: wrap;
      }

      .btn-primary,
      .btn-secondary,
      .btn-small {
        padding: 0.75rem 1.5rem;
        border: none;
        border-radius: 0.5rem;
        cursor: pointer;
        font-weight: 600;
        transition: background-color 0.3s;
      }

      .btn-primary {
        background: #2563eb;
        color: white;
      }

      .btn-primary:hover:not(:disabled) {
        background: #1d4ed8;
      }

      .btn-secondary {
        background: #f3f4f6;
        color: #111827;
        border: 1px solid #d1d5db;
      }

      .btn-secondary:hover:not(:disabled) {
        background: #e5e7eb;
      }

      .btn-primary:disabled,
      .btn-secondary:disabled,
      .tab:disabled {
        opacity: 0.6;
        cursor: not-allowed;
      }

      .form-section {
        padding: 1.5rem;
        border-radius: 1rem;
        background: #eef2ff;
        border: 1px solid #c7d2fe;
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

      .form-group input {
        padding: 0.75rem;
        border: 1px solid #e2e8f0;
        border-radius: 0.5rem;
        font-size: 1rem;
        font-family: inherit;
      }

      .form-group input:focus {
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

      .loading-state,
      .empty-state {
        padding: 2rem;
        text-align: center;
        border-radius: 1rem;
        background: #f8fafc;
        border: 1px solid #e2e8f0;
        color: #64748b;
      }

      .table-container {
        overflow-x: auto;
        border-radius: 1rem;
        border: 1px solid #e2e8f0;
        background: white;
      }

      .master-data-table {
        width: 100%;
        border-collapse: collapse;
      }

      .master-data-table thead {
        background: #f1f5f9;
        border-bottom: 2px solid #e2e8f0;
      }

      .master-data-table th {
        padding: 1rem;
        text-align: left;
        font-weight: 600;
        color: #475569;
      }

      .master-data-table td {
        padding: 1rem;
        border-bottom: 1px solid #e2e8f0;
        color: #1e293b;
      }

      .master-data-table tbody tr:hover {
        background: #f8fafc;
      }

      .actions {
        display: flex;
        gap: 0.5rem;
      }

      .btn-small {
        padding: 0.5rem 1rem;
        font-size: 0.875rem;
      }

      .btn-delete {
        background: #ef4444;
        color: white;
      }

      .btn-edit {
        background: #2563eb;
        color: white;
      }

      .btn-delete:hover:not(:disabled) {
        background: #dc2626;
      }

      /* Delete confirm modal */
      .modal-backdrop {
        position: fixed;
        inset: 0;
        background: rgba(15, 23, 42, 0.55);
        display: flex;
        align-items: center;
        justify-content: center;
        z-index: 9999;
      }

      .modal {
        width: min(420px, calc(100vw - 2rem));
        background: #ffffff;
        border: 1px solid #e2e8f0;
        border-radius: 0.75rem;
        box-shadow: 0 20px 50px rgba(0, 0, 0, 0.25);
        padding: 1rem;
      }

      .modal-title {
        font-weight: 700;
        font-size: 1.05rem;
        margin-bottom: 0.5rem;
        color: #0f172a;
      }

      .modal-body {
        color: #334155;
        margin-bottom: 1rem;
      }

      .modal-actions {
        display: flex;
        gap: 0.75rem;
        justify-content: flex-end;
      }
    `
  ]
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

