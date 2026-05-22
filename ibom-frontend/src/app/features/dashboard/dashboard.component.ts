import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-dashboard',
  standalone: true,
  imports: [CommonModule],
  template: `
    <section class="page">
      <h1>Dashboard</h1>
      <p>Welcome to the IBOM frontend scaffold.</p>

      <div class="cards">
        <div class="card">
          <h2>Members</h2>
          <p>Review your active members and team stats.</p>
        </div>
        <div class="card">
          <h2>Master data</h2>
          <p>Inspect master lists and reference data.</p>
        </div>
      </div>
    </section>
  `,
  styles: [
    `
      .page {
        display: grid;
        gap: 1.5rem;
      }

      .cards {
        display: grid;
        gap: 1rem;
        grid-template-columns: repeat(auto-fit, minmax(220px, 1fr));
      }

      .card {
        padding: 1.5rem;
        border-radius: 1rem;
        background: #f8fafc;
        border: 1px solid #e2e8f0;
      }

      .card h2 {
        margin-bottom: 0.75rem;
      }
    `
  ]
})
export class DashboardComponent {}
