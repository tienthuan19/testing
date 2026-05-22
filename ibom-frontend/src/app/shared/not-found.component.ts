import { Component } from '@angular/core';
import { RouterLink } from '@angular/router';

@Component({
  selector: 'app-not-found',
  standalone: true,
  imports: [RouterLink],
  template: `
    <section class="page">
      <h1>Page not found</h1>
      <p>The page you were looking for does not exist.</p>
      <a routerLink="/dashboard" class="button">Return to dashboard</a>
    </section>
  `,
  styles: [
    `
      .page {
        max-width: 580px;
        margin: 0 auto;
        text-align: center;
      }

      .button {
        display: inline-block;
        margin-top: 1.5rem;
        padding: 0.85rem 1.4rem;
        border-radius: 0.75rem;
        background: #2563eb;
        color: #ffffff;
        text-decoration: none;
        font-weight: 700;
      }
    `
  ]
})
export class NotFoundComponent {}
