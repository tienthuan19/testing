import { Component, OnInit, signal, OnDestroy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule, ReactiveFormsModule, FormBuilder, FormGroup, Validators } from '@angular/forms';
import { Subject } from 'rxjs';
import { takeUntil } from 'rxjs/operators';
import { MemberService } from '../../core/services/member.service';
import { Member, CreateMemberRequest, MemberListResponse } from '../../models/member.model';

@Component({
  selector: 'app-members',
  standalone: true,
  imports: [CommonModule, FormsModule, ReactiveFormsModule],
  template: `
    <section class="page">
      <h1>Members</h1>
      <p>View and manage team members.</p>

      <div class="section-header">
        <button class="btn-primary" (click)="toggleAddForm()" [disabled]="isLoading()">
          {{ showAddForm() ? 'Cancel' : '+ Add Member' }}
        </button>
        <button class="btn-secondary" (click)="refreshMembers()" [disabled]="isLoading()">
          Refresh
        </button>
      </div>

      <!-- Add Member Form -->
      <div class="form-section" *ngIf="showAddForm()">
        <h2>Add New Member</h2>
        <form [formGroup]="memberForm" (ngSubmit)="onAddMember()" class="form">
          <div class="form-group">
            <label>Username</label>
            <input
              type="text"
              formControlName="username"
              placeholder="Enter username"
            />
          </div>

          <div class="form-group">
            <label>Email</label>
            <input
              type="email"
              formControlName="email"
              placeholder="Enter email"
            />
          </div>

          <div class="form-group">
            <label>First Name</label>
            <input
              type="text"
              formControlName="firstName"
              placeholder="Enter first name"
            />
          </div>

          <div class="form-group">
            <label>Last Name</label>
            <input
              type="text"
              formControlName="lastName"
              placeholder="Enter last name"
            />
          </div>

          <div class="form-group">
            <label>Role</label>
            <select formControlName="role">
              <option value="">Select a role</option>
              <option value="ADMIN">Admin</option>
              <option value="MANAGER">Manager</option>
              <option value="MEMBER">Member</option>
            </select>
          </div>

          <div class="error-message" *ngIf="errorMessage()">
            {{ errorMessage() }}
          </div>

          <div class="success-message" *ngIf="successMessage()">
            {{ successMessage() }}
          </div>

          <button
            type="submit"
            [disabled]="!memberForm.valid || isLoading()"
            class="btn-primary"
          >
            {{ isLoading() ? 'Adding...' : 'Add Member' }}
          </button>
        </form>
      </div>

      <!-- Loading State -->
      <div class="loading-state" *ngIf="isLoading() && members().length === 0">
        <p>Loading members...</p>
      </div>

      <!-- Members List -->
      <div class="table-container" *ngIf="!isLoading() || members().length > 0">
        <table class="members-table" *ngIf="members().length > 0">
          <thead>
            <tr>
              <th>Username</th>
              <th>Email</th>
              <th>Name</th>
              <th>Role</th>
              <th>Status</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            <tr *ngFor="let member of members()">
              <td>{{ member.username }}</td>
              <td>{{ member.email }}</td>
              <td>{{ member.firstName || '' }} {{ member.lastName || '' }}</td>
              <td>
                <span class="badge" [class]="'role-' + (member.role || 'member').toLowerCase()">
                  {{ member.role || 'MEMBER' }}
                </span>
              </td>
              <td>
                <span class="status" [class]="'status-' + (member.status || 'active').toLowerCase()">
                  {{ member.status || 'ACTIVE' }}
                </span>
              </td>
              <td class="actions">
                <button class="btn-small btn-delete" (click)="onDeleteMember(member.id)" [disabled]="isLoading()">
                  Delete
                </button>
              </td>
            </tr>
          </tbody>
        </table>

        <div class="empty-state" *ngIf="!isLoading() && members().length === 0">
          <p>No members found. Add one to get started.</p>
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
        background: #f8fafc;
        border: 1px solid #e2e8f0;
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
      .form-group select {
        padding: 0.75rem;
        border: 1px solid #e2e8f0;
        border-radius: 0.5rem;
        font-size: 1rem;
        font-family: inherit;
      }

      .form-group input:focus,
      .form-group select:focus {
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

      .members-table {
        width: 100%;
        border-collapse: collapse;
      }

      .members-table thead {
        background: #f1f5f9;
        border-bottom: 2px solid #e2e8f0;
      }

      .members-table th {
        padding: 1rem;
        text-align: left;
        font-weight: 600;
        color: #475569;
      }

      .members-table td {
        padding: 1rem;
        border-bottom: 1px solid #e2e8f0;
        color: #1e293b;
      }

      .members-table tbody tr:hover {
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
export class MembersComponent implements OnInit, OnDestroy {
  members = signal<Member[]>([]);
  memberForm: FormGroup;
  showAddForm = signal(false);
  isLoading = signal(false);
  errorMessage = signal('');
  successMessage = signal('');
  private destroy$ = new Subject<void>();

  constructor(
    private memberService: MemberService,
    private fb: FormBuilder
  ) {
    this.memberForm = this.fb.group({
      username: ['', [Validators.required, Validators.minLength(3)]],
      email: ['', [Validators.required, Validators.email]],
      firstName: [''],
      lastName: [''],
      role: ['MEMBER'],
    });
  }

  ngOnInit(): void {
    this.loadMembers();
  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }

  loadMembers(): void {
    this.isLoading.set(true);
    this.errorMessage.set('');

    this.memberService
      .getMembers()
      .pipe(takeUntil(this.destroy$))
      .subscribe({
        next: (response: MemberListResponse) => {
          this.isLoading.set(false);
          this.members.set(response.data || []);
        },
        error: (error) => {
          this.isLoading.set(false);
          console.error('Failed to load members:', error);
          this.errorMessage.set(error?.error?.message || 'Failed to load members');
        },
      });
  }

  refreshMembers(): void {
    this.loadMembers();
  }

  toggleAddForm(): void {
    this.showAddForm.update((value) => !value);
    if (!this.showAddForm()) {
      this.memberForm.reset({ role: 'MEMBER' });
      this.errorMessage.set('');
      this.successMessage.set('');
    }
  }

  onAddMember(): void {
    if (!this.memberForm.valid) {
      this.errorMessage.set('Please fill in all required fields');
      return;
    }

    this.isLoading.set(true);
    this.errorMessage.set('');
    this.successMessage.set('');

    const request: CreateMemberRequest = this.memberForm.value;

    this.memberService
      .createMember(request)
      .pipe(takeUntil(this.destroy$))
      .subscribe({
        next: () => {
          this.isLoading.set(false);
          this.successMessage.set('Member added successfully!');
          this.memberForm.reset({ role: 'MEMBER' });
          setTimeout(() => {
            this.showAddForm.set(false);
            this.successMessage.set('');
            this.loadMembers();
          }, 1500);
        },
        error: (error) => {
          this.isLoading.set(false);
          console.error('Add member error:', error);
          this.errorMessage.set(error?.error?.message || 'Failed to add member');
        },
      });
  }

  onDeleteMember(id: string): void {
    if (confirm('Are you sure you want to delete this member?')) {
      this.isLoading.set(true);
      this.memberService
        .deleteMember(id)
        .pipe(takeUntil(this.destroy$))
        .subscribe({
          next: () => {
            this.isLoading.set(false);
            this.successMessage.set('Member deleted successfully');
            setTimeout(() => {
              this.successMessage.set('');
              this.loadMembers();
            }, 1500);
          },
          error: (error) => {
            this.isLoading.set(false);
            console.error('Delete member error:', error);
            this.errorMessage.set(error?.error?.message || 'Failed to delete member');
          },
        });
    }
  }
}
