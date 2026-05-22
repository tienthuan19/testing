import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-profile',
  standalone: true,
  imports: [CommonModule],
  template: `
    <section class="page">
      <h1>Profile</h1>
      <p>Update your profile information and preferences.</p>

      <div class="placeholder">
        <p>Profile details and settings will go here.</p>
      </div>
    </section>
  `,
  styles: [
    `
      .page {
        display: grid;
        gap: 1.25rem;
      }

      .placeholder {
        padding: 1.5rem;
        border-radius: 1rem;
        background: #e0f2fe;
        border: 1px solid #bae6fd;
      }
    `
  ]
})
export class ProfileComponent {}
