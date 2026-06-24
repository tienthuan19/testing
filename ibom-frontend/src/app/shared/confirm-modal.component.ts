import { Component, EventEmitter, Input, Output } from '@angular/core';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-confirm-modal',
  standalone: true,
  imports: [CommonModule],
  template: `
    <div class="modal-backdrop" *ngIf="open" role="dialog" aria-modal="true">
      <div class="modal">
        <h3>{{ title }}</h3>
        <p>{{ message }}</p>

        <div class="modal-actions">
          <button type="button" class="btn-primary" (click)="confirm.emit()">
            Confirm
          </button>
          <button type="button" class="btn-secondary" (click)="cancel.emit()">
            Cancel
          </button>
        </div>
      </div>
    </div>
  `,
  styles: [``]
})
export class ConfirmModalComponent {
  @Input() open = false;
  @Input() title = 'Confirm';
  @Input() message = 'Are you sure?';

  @Output() confirm = new EventEmitter<void>();
  @Output() cancel = new EventEmitter<void>();
}

