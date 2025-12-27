import { Component, OnInit, OnDestroy, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { AuthService } from '../../services/auth.service';
import { Subscription } from 'rxjs';
import { UserDashboardComponent } from '../user-dashboard/user-dashboard.component';

@Component({
  selector: 'app-header',
  standalone: true,
  imports: [CommonModule, RouterModule, UserDashboardComponent],
  template: `
    <header class="header">
      <div class="header-left">
        <div class="logo">
          <span class="logo-text">BETWIN.</span>
        </div>
        <nav class="nav-menu">
          <a routerLink="/" class="nav-item" routerLinkActive="active" [routerLinkActiveOptions]="{ exact: true }">BETTING</a>
          <a routerLink="/live" class="nav-item" routerLinkActive="active">LIVE</a>
          <a href="#" class="nav-item">AVIATOR</a>
          <a href="#" class="nav-item">CASINO</a>
          <a href="#" class="nav-item">PROMOTIONS</a>
        </nav>
      </div>
      <div class="header-right">
        <ng-container *ngIf="!user; else logged">
          <button class="btn-icon">⊙</button>
          <button class="btn-icon">☎</button>
          <button class="btn-icon">📋</button>
          <button class="btn-icon">🗺</button>
          <button class="btn-register" (click)="openRegister()">REGISTER</button>
          <button class="btn-login" (click)="openLogin()">LOGIN</button>
        </ng-container>
        <ng-template #logged>
          <div class="user-pill">
            <img [src]="user?.avatar" class="avatar" alt="avatar" (click)="toggleDashboard()">
            <div class="user-info">
              <div class="name">{{ user?.name }}</div>
              <div class="balance">UGX {{ user?.balanceUGX | number:'1.0-0' }}</div>
            </div>
            <button class="btn-logout-holder">
              <button class="btn-logout" (click)="logout()">Logout</button>
            </button>
          </div>
        </ng-template>
        <app-user-dashboard *ngIf="showDashboard" (closeDashboard)="closeDashboard()"></app-user-dashboard>
      </div>
    </header>
  `,
  styles: [`
    :host {
      --primary: #c024bc;
      --darker: #020617;
      --text: #e2e8f0;
      --border: #334155;
    }

    .header {
      display: flex;
      justify-content: space-between;
      align-items: center;
      padding: 0.75rem 1.5rem;
      background: var(--darker);
      border-bottom: 1px solid var(--border);
      gap: 2rem;
    }

    .header-left {
      display: flex;
      align-items: center;
      gap: 1.5rem;
      flex: 1;
      min-width: 0;
    }

    .logo {
      display: flex;
      align-items: center;
      gap: 0.5rem;
      white-space: nowrap;
    }

    .logo-text {
      font-size: 18px;
      font-weight: bold;
      color: var(--primary);
    }

    .nav-menu {
      display: flex;
      gap: 0.5rem;
      overflow-x: auto;
      scrollbar-width: none;

      &::-webkit-scrollbar {
        display: none;
      }
    }

    .nav-item {
      padding: 0.5rem 0.75rem;
      font-size: 11px;
      font-weight: 500;
      color: var(--text);
      text-decoration: none;
      white-space: nowrap;
      border-bottom: 2px solid transparent;
      transition: all 0.2s;

      &:hover {
        color: var(--primary);
      }

      &.active {
        color: var(--primary);
        border-bottom-color: var(--primary);
      }
    }

    .header-right {
      display: flex;
      align-items: center;
      gap: 0.75rem;
      white-space: nowrap;
    }

    .user-pill {
      display: flex;
      align-items: center;
      gap: 0.5rem;
      white-space: nowrap;
      flex-shrink: 0;
    }

    .avatar {
      width: 30px;
      height: 30px;
      border-radius: 50%;
      object-fit: cover;
      border: 1px solid rgba(255,255,255,0.06);
      flex-shrink: 0;
    }

    .user-info {
      display: flex;
      flex-direction: column;
      line-height: 1;
      min-width: 0;
    }

    .user-info .name {
      font-size: 12px;
      font-weight: 600;
      color: var(--text);
      white-space: nowrap;
      overflow: hidden;
      text-overflow: ellipsis;
    }

    .user-info .balance {
      font-size: 11px;
      color: var(--primary);
      font-weight: 700;
    }
    .btn-logout-holder{background:rgba(255,255,255,0.02);padding:4px;border-radius:6px}
    .btn-logout{background:none;border:none;color:var(--text);cursor:pointer;padding:6px 8px;border-radius:4px}

    .btn-icon {
      width: 28px;
      height: 28px;
      display: flex;
      align-items: center;
      justify-content: center;
      border-radius: 4px;
      background: rgba(255, 255, 255, 0.05);
      color: var(--text);
      cursor: pointer;
      transition: all 0.2s;
      font-size: 16px;

      &:hover {
        background: rgba(255, 255, 255, 0.1);
      }
    }

    .btn-register {
      padding: 0.4rem 0.8rem;
      background: rgba(192, 36, 188, 0.2);
      color: var(--primary);
      border: 1px solid var(--primary);
      border-radius: 4px;
      font-size: 11px;
      font-weight: 600;
      cursor: pointer;
      transition: all 0.2s;

      &:hover {
        background: rgba(192, 36, 188, 0.3);
      }
    }

    .btn-login {
      padding: 0.4rem 0.8rem;
      background: var(--primary);
      color: white;
      border-radius: 4px;
      font-size: 11px;
      font-weight: 600;
      cursor: pointer;
      transition: all 0.2s;

      &:hover {
        opacity: 0.9;
      }
    }

    @media (max-width: 1200px) {
      .header {
        padding: 0.5rem 1rem;
      }

      .nav-item {
        font-size: 10px;
        padding: 0.4rem 0.5rem;
      }
    }

    @media (max-width: 768px) {
      .header {
        flex-direction: column;
        gap: 0.5rem;
      }

      .nav-menu {
        width: 100%;
        overflow-x: auto;
      }

      .header-right {
        width: 100%;
        justify-content: flex-end;
      }
    }
  `]
})
export class HeaderComponent implements OnInit, OnDestroy {
  user: any = null;
  showDashboard = false;
  sub?: Subscription;
  sub2?: Subscription;
  constructor(private auth: AuthService, private cdr: ChangeDetectorRef) {}

  ngOnInit() {
    this.sub = this.auth.userChanges.subscribe(u => { this.user = u; this.cdr.detectChanges(); });
    this.sub2 = this.auth.dashboardChanges.subscribe(show => { this.showDashboard = show; this.cdr.detectChanges(); });
  }

  ngOnDestroy() { 
    this.sub?.unsubscribe(); 
    this.sub2?.unsubscribe();
  }

  openLogin() { this.auth.open('login'); }
  openRegister() { this.auth.open('register'); }
  logout() { this.auth.logout(); }
  toggleDashboard() { this.auth.openDashboard(); }
  closeDashboard() { this.auth.closeDashboard(); }
}
