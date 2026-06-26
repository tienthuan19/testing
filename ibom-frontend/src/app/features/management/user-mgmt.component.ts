import { Component, OnInit, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import {
  FormsModule,
  ReactiveFormsModule,
  FormBuilder,
  FormGroup,
  Validators,
} from '@angular/forms';
import { UserMgmtService } from '../../core/services/user-mgmt.service';
import { UserAccount } from '../../models/member.model';
import { AuthService } from '../../core/services/auth.service';

@Component({
  selector: 'app-user-mgmt',
  standalone: true,
  imports: [CommonModule, FormsModule, ReactiveFormsModule], // THÊM ReactiveFormsModule
  templateUrl: './user-mgmt.component.html',
  styleUrls: ['./user-mgmt.component.css'],
})
export class UserMgmtComponent implements OnInit {
  activeTab = signal<'MANAGER' | 'MEMBER'>('MANAGER');
  users = signal<UserAccount[]>([]);
  isLoading = signal(false);

  currentUserId = signal<string | number>('');
  searchQuery = signal<string>('');

  // --- CÁC BIẾN CHO FORM ADD USER ---
  showAddForm = signal(false);
  userForm: FormGroup;
  errorMessage = signal<string>('');
  successMessage = signal<string>('');

  constructor(
    private userMgmtService: UserMgmtService,
    private authService: AuthService,
    private fb: FormBuilder, // Inject FormBuilder
  ) {
    // Khởi tạo Form
    this.userForm = this.fb.group({
      username: ['', Validators.required],
      email: ['', [Validators.required, Validators.email]],
      role: ['MANAGER', Validators.required],
    });
  }

  ngOnInit() {
    // SỬA LỖI TS2339: getCurrentUser() trả về Observable nên phải subscribe
    this.authService.getCurrentUser().subscribe({
      next: (user) => {
        if (user && user.id) {
          this.currentUserId.set(user.id);
        }
      },
    });
    this.loadUsers();
  }

  switchTab(role: 'MANAGER' | 'MEMBER') {
    this.activeTab.set(role);
    this.searchQuery.set('');
    this.loadUsers();
  }

  onSearch() {
    this.loadUsers();
  }

  loadUsers() {
    this.isLoading.set(true);
    this.userMgmtService.getUsersByRole(this.activeTab(), this.searchQuery()).subscribe({
      next: (data) => {
        this.users.set(data);
        this.isLoading.set(false);
      },
      error: () => this.isLoading.set(false),
    });
  }

  onToggleStatus(user: UserAccount) {
    const oldStatus = user.isActive;

    user.isActive = !oldStatus;
    this.users.update((list) => [...list]);

    this.userMgmtService.toggleUserStatus(user.id).subscribe({
      next: (updatedUser) => {
        user.isActive = updatedUser.isActive;
        this.users.update((list) => [...list]);
      },
      error: (err) => {
        user.isActive = oldStatus;

        this.users.update((list) => [...list]);

        const backendErrorMsg =
          err.error?.message || 'Lỗi hệ thống: Không thể thay đổi trạng thái!';

        setTimeout(() => {
          alert(backendErrorMsg);
        }, 50);
      },
    });
  }

  toggleAddForm() {
    this.showAddForm.set(!this.showAddForm());
    this.errorMessage.set('');
    this.successMessage.set('');
    if (!this.showAddForm()) {
      this.userForm.reset({ role: 'MANAGER' });
    }
  }

  onAddUser() {
    if (this.userForm.invalid) return;
    this.isLoading.set(true);

    console.log('Dữ liệu form:', this.userForm.value);
    setTimeout(() => {
      this.isLoading.set(false);
      this.successMessage.set('User created successfully!');
      this.toggleAddForm();
    }, 1000);
  }
}
