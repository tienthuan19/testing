import { Routes } from '@angular/router';
import { LoginComponent } from './features/auth/login.component';
import { DashboardComponent } from './features/dashboard/dashboard.component';
import { MasterDataComponent } from './features/master-data/master-data.component';
import { MembersComponent } from './features/members/members.component';
import { ProfileComponent } from './features/profile/profile.component';
import { NotFoundComponent } from './shared/not-found.component';

export const routes: Routes = [
  { path: '', redirectTo: 'dashboard', pathMatch: 'full' },
  { path: 'login', component: LoginComponent },
  { path: 'dashboard', component: DashboardComponent },
  { path: 'master-data', component: MasterDataComponent },
  { path: 'members', component: MembersComponent },
  { path: 'profile', component: ProfileComponent },
  { path: '**', component: NotFoundComponent }
];
