import { Injectable } from '@angular/core';

@Injectable({
  providedIn: 'root'
})
export class AuthService {
  private _authenticated = false;

  get isAuthenticated(): boolean {
    return this._authenticated;
  }

  login(username: string, password: string): Promise<boolean> {
    this._authenticated = Boolean(username && password);
    return Promise.resolve(this._authenticated);
  }

  logout(): void {
    this._authenticated = false;
  }
}
