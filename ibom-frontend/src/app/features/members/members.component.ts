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
  templateUrl: './members.component.html',
  styleUrl: './members.component.css'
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
