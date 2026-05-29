import { Component, OnInit, signal, OnDestroy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule, ReactiveFormsModule, FormBuilder, FormGroup, Validators } from '@angular/forms';
import { Subject } from 'rxjs';
import { takeUntil } from 'rxjs/operators';
import { MasterDataService } from '../../core/services/master-data.service';
import { MasterData, CreateMasterDataRequest, MasterDataListResponse } from '../../models/master-data.model';

@Component({
  selector: 'app-master-data',
  standalone: true,
  imports: [CommonModule, FormsModule, ReactiveFormsModule],
  template: `
    <section class="page">
      <h1>Master Data</h1>
      <p>Manage lookup values and reference data for the application.</p>

      <div class="section-header">
        <button class="btn-primary" (click)="toggleAddForm()" [disabled]="isLoading()">
          {{ showAddForm() ? 'Cancel' : '+ Add Master Data' }}
        </button>
        <button class="btn-secondary" (click)="refreshMasterData()" [disabled]="isLoading()">
          Refresh
        </button>
      </div>

      <!-- Add Master Data Form -->
      <div class="form-section" *ngIf="showAddForm()">
        <h2>Add New Master Data</h2>
        <form [formGroup]="masterDataForm" (ngSubmit)="onAddMasterData()" class="form">
          <div class="form-group">
            <label>Key</label>
            <input
              type="text"
              formControlName="key"
              placeholder="Enter unique key"
            />
          </div>

          <div class="form-group">
            <label>Value</label>
            <input
              type="text"
              formControlName="value"
              placeholder="Enter value"
            />
          </div>

          <div class="form-group">
            <label>Category</label>
            <input
              type="text"
              formControlName="category"
              placeholder="Enter category"
            />
          </div>

          <div class="form-group">
            <label>Description</label>
            <textarea
              formControlName="description"
              placeholder="Enter description"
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
            [disabled]="!masterDataForm.valid || isLoading()"
            class="btn-primary"
          >
            {{ isLoading() ? 'Adding...' : 'Add Master Data' }}
          </button>
        </form>
      </div>

      <!-- Loading State -->
      <div class="loading-state" *ngIf="isLoading() && masterDataList().length === 0">
        <p>Loading master data...</p>
      </div>

      <!-- Master Data List -->
      <div class="table-container" *ngIf="!isLoading() || masterDataList().length > 0">
        <table class="master-data-table" *ngIf="masterDataList().length > 0">
          <thead>
            <tr>
              <th>Key</th>
              <th>Value</th>
              <th>Category</th>
              <th>Description</th>
              <th>Status</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            <tr *ngFor="let data of masterDataList()">
              <td><strong>{{ data.key }}</strong></td>
              <td>{{ data.value }}</td>
              <td>
                <span class="badge badge-category" *ngIf="data.category">
                  {{ data.category }}
                </span>
              </td>
              <td>{{ data.description || '-' }}</td>
              <td>
                <span class="status" [class]="'status-' + (data.status || 'active').toLowerCase()">
                  {{ data.status || 'ACTIVE' }}
                </span>
              </td>
              <td class="actions">
                <button class="btn-small btn-delete" (click)="onDeleteMasterData(data.id)" [disabled]="isLoading()">
                  Delete
                </button>
              </td>
            </tr>
          </tbody>
        </table>

        <div class="empty-state" *ngIf="!isLoading() && masterDataList().length === 0">
          <p>No master data found. Add one to get started.</p>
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
      .btn-secondary:disabled {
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

      .badge {
        display: inline-block;
        padding: 0.25rem 0.75rem;
        border-radius: 0.5rem;
        font-size: 0.875rem;
        font-weight: 600;
        text-transform: uppercase;
      }

      .badge-category {
        background: #e0e7ff;
        color: #3730a3;
      }

      .status {
        display: inline-block;
        padding: 0.25rem 0.75rem;
        border-radius: 0.5rem;
        font-size: 0.875rem;
        font-weight: 600;
        text-transform: uppercase;
      }

      .status-active {
        background: #dcfce7;
        color: #166534;
      }

      .status-inactive {
        background: #fee2e2;
        color: #991b1b;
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

      .btn-delete:hover:not(:disabled) {
        background: #dc2626;
      }
    `
  ]
})
export class MasterDataComponent implements OnInit, OnDestroy {
  masterDataList = signal<MasterData[]>([]);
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
      key: ['', [Validators.required, Validators.minLength(2)]],
      value: ['', [Validators.required]],
      category: [''],
      description: [''],
    });
  }

  ngOnInit(): void {
    this.loadMasterData();
  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }

  loadMasterData(): void {
    this.isLoading.set(true);
    this.errorMessage.set('');

    this.masterDataService
      .getMasterDataList()
      .pipe(takeUntil(this.destroy$))
      .subscribe({
        next: (response: MasterDataListResponse) => {
          this.isLoading.set(false);
          this.masterDataList.set(response.data || []);
        },
        error: (error) => {
          this.isLoading.set(false);
          console.error('Failed to load master data:', error);
          this.errorMessage.set(error?.error?.message || 'Failed to load master data');
        },
      });
  }

  refreshMasterData(): void {
    this.loadMasterData();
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
      this.errorMessage.set('Please fill in all required fields');
      return;
    }

    this.isLoading.set(true);
    this.errorMessage.set('');
    this.successMessage.set('');

    const request: CreateMasterDataRequest = this.masterDataForm.value;

    this.masterDataService
      .createMasterData(request)
      .pipe(takeUntil(this.destroy$))
      .subscribe({
        next: () => {
          this.isLoading.set(false);
          this.successMessage.set('Master data added successfully!');
          this.masterDataForm.reset();
          setTimeout(() => {
            this.showAddForm.set(false);
            this.successMessage.set('');
            this.loadMasterData();
          }, 1500);
        },
        error: (error) => {
          this.isLoading.set(false);
          console.error('Add master data error:', error);
          this.errorMessage.set(error?.error?.message || 'Failed to add master data');
        },
      });
  }

  onDeleteMasterData(id: string): void {
    if (confirm('Are you sure you want to delete this master data?')) {
      this.isLoading.set(true);
      this.masterDataService
        .deleteMasterData(id)
        .pipe(takeUntil(this.destroy$))
        .subscribe({
          next: () => {
            this.isLoading.set(false);
            this.successMessage.set('Master data deleted successfully');
            setTimeout(() => {
              this.successMessage.set('');
              this.loadMasterData();
            }, 1500);
          },
          error: (error) => {
            this.isLoading.set(false);
            console.error('Delete master data error:', error);
            this.errorMessage.set(error?.error?.message || 'Failed to delete master data');
          },
        });
    }
  }
}
