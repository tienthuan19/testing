import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';

@Component({
  selector: 'app-login',
  standalone: true,
  imports: [CommonModule, RouterLink],
  template: `
    <section class="page form-page">
      <h1>Login</h1>
      <p>Sign in to access the IBOM dashboard.</p>

      <form class="auth-form">
        <label>
          Username
          <input type="text" placeholder="admin" />
        </label>

        <label>
          Password
          <input type="password" placeholder="••••••••" />
        </label>

        <button type="button">Sign in</button>
      </form>

      <p class="help-text">
        Try <a routerLink="/dashboard">Dashboard</a> without login for now.
      </p>
    </section>
  `,
  styles: [
    `
      .page {
        max-width: 520px;
        margin: 0 auto;
        padding: 2rem;
      }

      .auth-form {
        display: grid;
        gap: 1rem;
        margin-top: 1.5rem;
      }

      label {
        display: grid;
        gap: 0.5rem;
        font-size: 0.95rem;
        font-weight: 600;
      }

      input {
        width: 100%;
        border: 1px solid #d1d5db;
        border-radius: 0.75rem;
        padding: 0.85rem 1rem;
        font-size: 1rem;
      }

      button {
        width: fit-content;
        border: none;
        border-radius: 0.85rem;
        padding: 0.95rem 1.5rem;
        color: #ffffff;
        background: #2563eb;
        cursor: pointer;
        font-weight: 700;
      }

      .help-text {
        margin-top: 1.5rem;
        color: #475569;
      }

      .help-text a {
        color: #2563eb;
        text-decoration: none;
      }
    `
  ]
})
export class LoginComponent {}
