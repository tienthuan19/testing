import { Component } from '@angular/core';
import { RouterLink, RouterLinkActive } from '@angular/router';
import { AuthService } from '../core/services/auth.service';

@Component({
  selector: 'app-navigation',
  standalone: true,
  imports: [RouterLink, RouterLinkActive],
  template: `
    <nav class="sidebar">
      <div class="sidebar-header">
        <h2>iBOM</h2>
      </div>
      <ul class="nav-links">
        <li><a routerLink="/dashboard" routerLinkActive="active">Dashboard</a></li>
        <li><a routerLink="/user-mgmt" routerLinkActive="active">User Management</a></li>
        <li><a routerLink="/members" routerLinkActive="active">Members</a></li>
        <li><a routerLink="/master-data" routerLinkActive="active">Master Data</a></li>
        <li><a routerLink="/profile" routerLinkActive="active">My Profile</a></li>
      </ul>
      <div class="sidebar-footer">
        <button (click)="logout()" class="btn-logout">Logout</button>
      </div>
    </nav>
  `,
  styles: [
    `
      .sidebar {
        width: 250px;
        position: fixed;
        top: 0;
        left: 0;
        bottom: 0;

        /* Nền kính mờ đặc hơn chút để chống rối mắt khi cuộn nội dung phía sau */
        background: rgba(255, 255, 255, 0.5) !important;
        backdrop-filter: blur(25px) saturate(200%);
        -webkit-backdrop-filter: blur(25px) saturate(200%);
        border-right: 1px solid rgba(255, 255, 255, 0.5);
        box-shadow: 2px 0 20px rgba(0, 0, 0, 0.02);

        padding: 2.5rem 1rem;
        display: flex;
        flex-direction: column;
        z-index: 100;
        box-sizing: border-box;
      }

      .sidebar-header h2 {
        color: #0f172a; /* Màu slate siêu đậm của Apple */
        font-size: 26px;
        font-weight: 850;
        margin: 0 0 2rem 0;
        padding-left: 0.8rem;
        letter-spacing: -0.04em;
      }

      .nav-links {
        list-style: none;
        padding: 0;
        margin: 0;
        flex-grow: 1;
      }

      .nav-links li {
        margin-bottom: 0.35rem;
      }

      .nav-links a {
        display: block;
        padding: 0.75rem 1rem;
        color: #1e293b !important; /* Chữ khi chưa hover cực kỳ rõ nét */
        font-weight: 600;
        font-size: 14.5px;
        text-decoration: none;
        border-radius: 12px;
        transition: all 0.2s cubic-bezier(0.25, 1, 0.5, 1);
      }

      /* Hiệu ứng Hover nhẹ nhàng xuyên thấu */
      .nav-links a:hover {
        background: rgba(255, 255, 255, 0.5) !important;
        color: #0071e3 !important;
        transform: translateX(2px);
      }

      /* Khối màu Active xanh đại dương sâu rực rỡ */
      .nav-links a.active {
        background: #0071e3 !important;
        color: #ffffff !important;
        font-weight: 600;
        box-shadow: 0 6px 16px rgba(0, 113, 227, 0.25);
      }

      .sidebar-footer {
        margin-top: auto;
      }

      .btn-logout {
        width: 100%;
        background: rgba(255, 59, 48, 0.9) !important; /* Đỏ hệ điều hành iOS */
        border: 1px solid rgba(255, 255, 255, 0.1) !important;
        color: white !important;
        border-radius: 12px !important;
        padding: 0.8rem !important;
        font-weight: 700;
        font-size: 14.5px;
        cursor: pointer;
        transition: all 0.2s ease;
        box-shadow: 0 4px 12px rgba(255, 59, 48, 0.15);
      }

      .btn-logout:hover {
        background: rgb(255, 69, 58) !important;
        transform: scale(0.98);
        box-shadow: 0 6px 16px rgba(255, 59, 48, 0.25);
      }
    `,
  ],
})
export class NavigationComponent {
  constructor(private readonly authService: AuthService) {}
  logout() {
    this.authService.logout();
  }
}
