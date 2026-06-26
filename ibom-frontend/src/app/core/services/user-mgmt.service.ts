import { Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../../environments/environment';
import { UserAccount } from '../../models/member.model';

@Injectable({ providedIn: 'root' })
export class UserMgmtService {
  private apiUrl = `${environment.apiUrl}/user`; // Hoặc /user

  constructor(private http: HttpClient) {}

  getUsersByRole(role: string, search: string = ''): Observable<UserAccount[]> {
    // Gắn role vào URL (?role=MANAGER hoặc ?role=MEMBER)
    let params = new HttpParams().set('role', role);

    // NẾU người dùng có gõ search, gắn thêm vào URL (?role=...&search=...)
    if (search && search.trim() !== '') {
      params = params.set('search', search.trim());
    }

    return this.http.get<UserAccount[]>(`${this.apiUrl}`, { params });
  }

  toggleUserStatus(id: string): Observable<any> {
    // Gọi API PUT /api/users/{id}/toggle-status (hoặc toggle-active)
    return this.http.put(`${this.apiUrl}/${id}/toggle-active`, {});
  }
}
