import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-members',
  standalone: true,
  imports: [CommonModule],
  template: `
    <section class="page">
      <h1>Members</h1>
      <p>View and manage member records here.</p>

      <div class="placeholder">
        <p>Member list integration can be added here.</p>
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
        background: #f1f5f9;
        border: 1px solid #cbd5e1;
      }
    `
  ]
})
export class MembersComponent {}
