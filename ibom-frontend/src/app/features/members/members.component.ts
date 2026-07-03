import { Component, OnInit, signal, OnDestroy } from '@angular/core';
import { CommonModule } from '@angular/common';
import {
  FormsModule,
  ReactiveFormsModule,
  FormBuilder,
  FormGroup,
  Validators,
} from '@angular/forms';
import { Router } from '@angular/router';
import { Subject } from 'rxjs';
import { takeUntil } from 'rxjs/operators';
import { MemberService } from '../../core/services/member.service';
import { MasterDataService } from '../../core/services/master-data.service'; // IMPORT MASTER DATA
import { Member, CreateMemberRequest, UserAccount } from '../../models/member.model';

@Component({
  selector: 'app-members',
  standalone: true,
  imports: [CommonModule, FormsModule, ReactiveFormsModule],
  templateUrl: './members.component.html',
  styleUrls: ['./members.component.css'],
})
export class MembersComponent implements OnInit, OnDestroy {
  members = signal<UserAccount[]>([]);
  memberForm: FormGroup;
  showAddForm = signal(false);

  // Các biến dùng chung
  isLoading = signal(false);
  errorMessage = signal('');
  successMessage = signal('');

  currentPage = signal(0);
  pageSize = signal(10);
  totalPages = signal(0);
  totalElements = signal(0);
  searchMode = signal<'ALL' | 'SKILL' | 'LANGUAGE'>('ALL');
  skillFilters = signal([{ skillId: null as any, seniorityId: null as any }]);
  langFilters = signal([{ languageId: null as any, level: '' }]);


  masterSkills = signal<any[]>([]);
  masterSeniorities = signal<any[]>([]);
  masterLanguages = signal<any[]>([]);

  private destroy$ = new Subject<void>();

  constructor(
    private memberService: MemberService,
    private masterDataService: MasterDataService,
    private fb: FormBuilder,
    private router: Router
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
    this.loadMasterData();
    this.loadMembers();
  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }

  loadMasterData(): void {
    this.masterDataService
      .getMasterSkillsList()
      .pipe(takeUntil(this.destroy$))
      .subscribe((data: any[]) => this.masterSkills.set(data));

    this.masterDataService
      .getMasterSenioritiesList()
      .pipe(takeUntil(this.destroy$))
      .subscribe((data: any[]) => this.masterSeniorities.set(data));

    this.masterDataService
      .getMasterLanguageList()
      .pipe(takeUntil(this.destroy$))
      .subscribe((data: any[]) => this.masterLanguages.set(data));
  }

  loadMembers(): void {
    this.isLoading.set(true);
    this.errorMessage.set('');

    this.memberService
      .getMembersPaginated(this.currentPage(), this.pageSize())
      .pipe(takeUntil(this.destroy$))
      .subscribe({
        next: (response: any) => {
          this.isLoading.set(false);
          this.members.set(response.content || response.data || []);
          this.totalPages.set(response.totalPages || 1);
          this.totalElements.set(response.totalElements || this.members().length);
        },
        error: (error: any) => {
          this.isLoading.set(false);
          console.error('Failed to load members:', error);
          this.errorMessage.set(error?.error?.message || 'Failed to load members');
        },
      });
  }

  onPageChange(newPage: number): void {
    if (newPage >= 0 && newPage < this.totalPages()) {
      this.currentPage.set(newPage);
      this.loadMembers();
    }
  }

  refreshMembers(): void {
    if (this.searchMode() !== 'ALL') {
      this.setSearchMode('ALL');
    } else {
      this.loadMembers();
    }
  }

  toggleAddForm(): void {
    this.showAddForm.update((value) => !value);
    if (!this.showAddForm()) {
      this.memberForm.reset({ role: 'MEMBER' });
      this.errorMessage.set('');
      this.successMessage.set('');
    }
  }

  viewProfile(event: Event, member: UserAccount): void {
    const profileId = (event.target as HTMLSelectElement).value;

    const url = this.router.createUrlTree(
        ['/memberprofiles', profileId],
        {
          queryParams: {
            username: member.name,
            email: member.email,
            role: member.role
          }
        }
      );

    window.open(
      this.router.serializeUrl(url),
      '_blank'
    );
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
            this.currentPage.set(0);
            this.setSearchMode('ALL');
          }, 1500);
        },
        error: (error: any) => {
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
              if (this.searchMode() === 'ALL') {
                this.loadMembers();
              } else {
                this.setSearchMode('ALL');
              }
            }, 1500);
          },
          error: (error: any) => {
            this.isLoading.set(false);
            console.error('Delete member error:', error);
            this.errorMessage.set(error?.error?.message || 'Failed to delete member');
          },
        });
    }
  }

  setSearchMode(mode: 'ALL' | 'SKILL' | 'LANGUAGE'): void {
    this.searchMode.set(mode);
    if (mode === 'ALL') {
      this.currentPage.set(0);
      this.loadMembers();
    }
  }

  // Quản lý Filter Skill
  addSkillFilter(): void {
    this.skillFilters.update((f) => [...f, { skillId: null, seniorityId: null }]);
  }
  removeSkillFilter(idx: number): void {
    this.skillFilters.update((f) => f.filter((_, i) => i !== idx));
  }

  // Quản lý Filter Language
  addLangFilter(): void {
    this.langFilters.update((f) => [...f, { languageId: null, level: '' }]);
  }
  removeLangFilter(idx: number): void {
    this.langFilters.update((f) => f.filter((_, i) => i !== idx));
  }

  onSearchBySkill(): void {

    const validFilters = this.skillFilters()
      .filter((f) => f.skillId && f.seniorityId)
      .map((f) => ({ skillId: Number(f.skillId), seniorityId: Number(f.seniorityId) }));

    if (validFilters.length === 0) return alert('Vui lòng chọn cặp Skill và Seniority!');

    this.isLoading.set(true);
    this.memberService.searchBySkill(validFilters).subscribe({
      next: (res: any) => {
        this.isLoading.set(false);
        this.members.set(res || []);
        this.totalPages.set(1);
      },
      error: () => this.isLoading.set(false),
    });
  }

  onSearchByLanguage(): void {
    const validFilters = this.langFilters()
      .filter((f) => f.languageId && f.level)
      .map((f) => ({
        languageId: Number(f.languageId),
        level: f.level,
      }));

    if (validFilters.length === 0) return alert('Vui lòng chọn ngôn ngữ và cấp độ!');

    this.isLoading.set(true);
    this.memberService.searchByLanguage(validFilters).subscribe({
      next: (res: any) => {
        this.isLoading.set(false);
        this.members.set(res || []);
        this.totalPages.set(1);
      },
      error: () => this.isLoading.set(false),
    });
  }
}
