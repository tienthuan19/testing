import { Routes } from '@angular/router';
import { LoginComponent } from './features/auth/login.component';
import { RegisterComponent } from './features/auth/register.component';
import { ForgotPasswordComponent } from './features/auth/forgot-password.component';
import { DashboardComponent } from './features/dashboard/dashboard.component';
import { MembersComponent } from './features/members/members.component';
import { MasterDataComponent } from './features/master-data/master-data.component';
import { ProfileComponent } from './features/profile/profile.component';
import { NotFoundComponent } from './shared/not-found.component';
import { AuthGuard } from './core/guards/auth.guard';
import { RoleGuard } from './core/guards/role.guard';
import { UserMgmtComponent } from './features/management/user-mgmt.component'; // <--- Import component mới

export const routes: Routes = [
  { path: '', redirectTo: '/login', pathMatch: 'full' },
  { path: 'login', component: LoginComponent },
  { path: 'register', component: RegisterComponent },
  { path: 'forgot-password', component: ForgotPasswordComponent },
  { path: 'dashboard', component: DashboardComponent, canActivate: [AuthGuard] },
  { path: 'members', component: MembersComponent, canActivate: [AuthGuard] },
  { path: 'user-mgmt', component: UserMgmtComponent, canActivate: [AuthGuard] },
  {
    path: 'master-data',
    component: MasterDataComponent,
    canActivate: [AuthGuard, RoleGuard]
  },
  {
    path: 'memberprofiles/:profileId',
    component: ProfileComponent,
    canActivate: [AuthGuard]
  },
  { path: 'profile', component: ProfileComponent, canActivate: [AuthGuard] },
  { path: 'profiles/:profileId', component: ProfileComponent, canActivate: [AuthGuard] },
  { path: '404', component: NotFoundComponent },
  { path: '**', redirectTo: '/404' },
];
