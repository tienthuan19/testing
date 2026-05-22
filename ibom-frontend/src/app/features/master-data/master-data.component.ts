import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-master-data',
  standalone: true,
  imports: [CommonModule],
  template: `
    <section class="page">
      <h1>Master Data</h1>
      <p>Manage lookup values for the application.</p>
      <div class="placeholder">
        <p>This page is ready for master data tables and controls.</p>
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
        background: #eef2ff;
        border: 1px solid #c7d2fe;
        color: #3730a3;
      }
    `
  ]
})
export class MasterDataComponent {}
