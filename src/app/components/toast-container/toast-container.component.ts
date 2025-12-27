import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ToastService, Toast } from '../../services/toast.service';

@Component({
  selector: 'app-toast-container',
  standalone: true,
  imports: [CommonModule],
  template: `
    <div class="toast-container">
      <div *ngFor="let t of toasts" class="toast" [ngClass]="t.type">
        {{ t.message }}
        <button (click)="dismiss(t.id)">✕</button>
      </div>
    </div>
  `,
  styles: [`
    .toast-container {
      position: fixed;
      top: 20px;
      right: 20px;
      z-index: 9999;
      display: flex;
      flex-direction: column;
      gap: 8px;
    }

    .toast {
      padding: 12px 16px;
      border-radius: 6px;
      background: #0f172a;
      color: #e6eef8;
      border-left: 4px solid #94a3b8;
      display: flex;
      justify-content: space-between;
      align-items: center;
      gap: 12px;
      max-width: 400px;
      animation: slideIn 0.3s ease-out;
    }

    .toast.success {
      border-left-color: #16a34a;
      background: rgba(22, 163, 74, 0.1);
    }

    .toast.error {
      border-left-color: #ef4444;
      background: rgba(239, 68, 68, 0.1);
    }

    .toast.warning {
      border-left-color: #f97316;
      background: rgba(249, 115, 22, 0.1);
    }

    .toast.info {
      border-left-color: #0ea5a4;
      background: rgba(14, 165, 164, 0.1);
    }

    .toast button {
      background: none;
      border: none;
      color: inherit;
      cursor: pointer;
      padding: 0;
      font-size: 16px;
    }

    @keyframes slideIn {
      from {
        transform: translateX(400px);
        opacity: 0;
      }
      to {
        transform: translateX(0);
        opacity: 1;
      }
    }
  `]
})
export class ToastContainerComponent implements OnInit {
  toasts: Toast[] = [];

  constructor(private toastService: ToastService) {}

  ngOnInit() {
    this.toastService.toasts.subscribe(toasts => this.toasts = toasts);
  }

  dismiss(id: string) {
    this.toastService.dismiss(id);
  }
}
