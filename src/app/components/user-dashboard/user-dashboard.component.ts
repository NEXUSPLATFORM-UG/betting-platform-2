import { Component, EventEmitter, Output, OnInit, OnDestroy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { AuthService } from '../../services/auth.service';
import { FirebaseService } from '../../services/firebase.service';
import { ToastService } from '../../services/toast.service';
import { Subscription } from 'rxjs';

@Component({
  selector: 'app-user-dashboard',
  standalone: true,
  imports: [CommonModule, FormsModule],
  template: `
    <div class="ud-overlay" (click)="close()">
      <div class="ud-card large" (click)="$event.stopPropagation()">
        <button class="ud-close" (click)="close()">✕</button>
        <div class="ud-header">
          <img [src]="user?.avatar" class="ud-avatar">
          <div class="ud-meta">
            <div class="ud-name">{{ user?.name }}</div>
            <div class="ud-balance">UGX {{ user?.balanceUGX | number:'1.0-0' }}</div>
          </div>
        </div>

        <div class="ud-tabs">
          <button [class.active]="tab==='wallet'" (click)="tab='wallet'">Wallet</button>
          <button [class.active]="tab==='mybets'" (click)="tab='mybets'">My Bets</button>
          <button [class.active]="tab==='profile'" (click)="tab='profile'">Profile</button>
          <button [class.active]="tab==='settings'" (click)="tab='settings'">Settings</button>
        </div>

        <div class="ud-body">
          <div *ngIf="tab==='wallet'">
            <h3>Wallet</h3>
            <div class="wallet-grid">
              <div class="wallet-balance">
                <div class="label">Balance (UGX)</div>
                <div class="value">{{ user?.balanceUGX | number:'1.0-0' }}</div>
                <div class="value-sub">UGX</div>
              </div>

              <div class="wallet-actions">
                <label>Deposit (UGX)</label>
                <input type="number" [(ngModel)]="depositAmount" min="1" step="100" placeholder="Enter amount" />
                
                <label>Payment Method</label>
                <div class="method-selection">
                  <label class="method-option" [class.selected]="depositMethod === 'mobile'" (click)="depositMethod = 'mobile'">
                    <input type="radio" value="mobile" [(ngModel)]="depositMethod" style="display:none;">
                    <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor"><path d="M6.62 10.79c1.44 2.83 3.76 5.14 6.59 6.59l2.2-2.2c.27-.27.67-.36 1.02-.24 1.12.37 2.33.57 3.57.57.55 0 1 .45 1 1V20c0 .55-.45 1-1 1-9.39 0-17-7.61-17-17 0-.55.45-1 1-1h3.5c.55 0 1 .45 1 1 0 1.25.2 2.45.57 3.57.11.35.03.74-.25 1.02l-2.2 2.2z"/></svg> Mobile Money
                  </label>
                  <label class="method-option" [class.selected]="depositMethod === 'card'" (click)="depositMethod = 'card'">
                    <input type="radio" value="card" [(ngModel)]="depositMethod" style="display:none;">
                    <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor"><path d="M20 4H4c-1.11 0-1.99.89-1.99 2L2 18c0 1.11.89 2 2 2h16c1.11 0 2-.89 2-2V6c0-1.11-.89-2-2-2zm0 14H4v-6h16v6zm0-10H4V6h16v2z"/></svg> Card
                  </label>
                </div>

                <div *ngIf="depositMethod === 'mobile'">
                  <label>Phone Number</label>
                  <input type="tel" [(ngModel)]="phoneNumber" placeholder="Enter phone number" style="margin-top: 8px;" />
                </div>

                <div *ngIf="depositMethod === 'card'">
                  <label>Card Number</label>
                  <input type="text" [(ngModel)]="cardNumber" placeholder="Enter card number" style="margin-top: 8px;" />
                </div>

                <button class="ud-btn primary" (click)="deposit()" [disabled]="!depositAmount || depositAmount <= 0 || (depositMethod === 'mobile' && !phoneNumber) || (depositMethod === 'card' && !cardNumber)">Deposit</button>

                <label>Withdraw (UGX)</label>
                <input type="number" [(ngModel)]="withdrawAmount" min="1" step="100" placeholder="Enter amount" />
                
                <label>Payment Method</label>
                <div class="method-selection">
                  <label class="method-option" [class.selected]="withdrawMethod === 'mobile'" (click)="withdrawMethod = 'mobile'">
                    <input type="radio" value="mobile" [(ngModel)]="withdrawMethod" style="display:none;">
                    <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor"><path d="M6.62 10.79c1.44 2.83 3.76 5.14 6.59 6.59l2.2-2.2c.27-.27.67-.36 1.02-.24 1.12.37 2.33.57 3.57.57.55 0 1 .45 1 1V20c0 .55-.45 1-1 1-9.39 0-17-7.61-17-17 0-.55.45-1 1-1h3.5c.55 0 1 .45 1 1 0 1.25.2 2.45.57 3.57.11.35.03.74-.25 1.02l-2.2 2.2z"/></svg> Mobile Money
                  </label>
                  <label class="method-option" [class.selected]="withdrawMethod === 'card'" (click)="withdrawMethod = 'card'">
                    <input type="radio" value="card" [(ngModel)]="withdrawMethod" style="display:none;">
                    <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor"><path d="M20 4H4c-1.11 0-1.99.89-1.99 2L2 18c0 1.11.89 2 2 2h16c1.11 0 2-.89 2-2V6c0-1.11-.89-2-2-2zm0 14H4v-6h16v6zm0-10H4V6h16v2z"/></svg> Card
                  </label>
                </div>

                <div *ngIf="withdrawMethod === 'mobile'">
                  <label>Phone Number</label>
                  <input type="tel" [(ngModel)]="phoneNumber" placeholder="Enter phone number" style="margin-top: 8px;" />
                </div>

                <div *ngIf="withdrawMethod === 'card'">
                  <label>Card Number</label>
                  <input type="text" [(ngModel)]="cardNumber" placeholder="Enter card number" style="margin-top: 8px;" />
                </div>

                <button class="ud-btn danger" (click)="withdraw()" [disabled]="!withdrawAmount || withdrawAmount <= 0 || (withdrawMethod === 'mobile' && !phoneNumber) || (withdrawMethod === 'card' && !cardNumber)">Withdraw</button>
              </div>
            </div>

            <h4>Transactions</h4>
            <div class="tx-list">
              <div *ngIf="transactions.length===0" class="muted">No transactions</div>
              <div *ngFor="let t of transactions" class="tx-item">
                <div class="tx-type">{{ t.type | uppercase }}</div>
                <div class="tx-amount">UGX {{ t.amountUGX | number:'1.0-0' }}</div>
                <div class="tx-date">{{ t.date | date:'short' }}</div>
              </div>
            </div>
          </div>

          <div *ngIf="tab==='mybets'">
            <h3>My Bets</h3>
            <div class="bet-filters">
              <button [class.active]="betFilter==='active'" (click)="betFilter='active'">Active</button>
              <button [class.active]="betFilter==='won'" (click)="betFilter='won'">Won</button>
              <button [class.active]="betFilter==='lost'" (click)="betFilter='lost'">Lose</button>
              <button [class.active]="betFilter==='cashed'" (click)="betFilter='cashed'">Cashed Out</button>
              <button [class.active]="betFilter==='virtual'" (click)="betFilter='virtual'">Virtual</button>
            </div>

            <div class="bets-list">
              <div *ngIf="filteredBets.length===0" class="muted">No bets placed</div>
              <div *ngFor="let id of filteredBets" class="bet-card">
                <div class="bet-top">
                  <div>Bet#{{ id }}</div>
                  <div class="status" [ngClass]="statusClass(bets[id].status)">{{ bets[id].status || 'PENDING' }}</div>
                </div>
                <div class="bet-body">
                  <div>Stake: <strong>UGX {{ bets[id].stakeUGX | number:'1.0-0' }}</strong></div>
                  <div>Potential: <strong>UGX {{ bets[id].payoutUGX | number:'1.0-0' }}</strong></div>
                </div>
                <div class="bet-actions">
                  <button class="ud-btn-sm" (click)="openBetDetail(id)">Open</button>
                  <button class="ud-btn-sm danger" *ngIf="canCashout(bets[id])" (click)="cashout(id)">Cashout UGX {{ cashoutAmounts[id] | number:'1.0-0' }}</button>
                </div>
              </div>
            </div>

            <div *ngIf="activeBetDetail" class="bet-detail">
              <h4>Bet#{{ activeBetId }}</h4>
              <div *ngFor="let m of activeBetDetail.matches" class="match-row">
                <div class="match-info">{{ m.matchDescription }} - {{ m.oddsType }} @ {{ m.oddsValue }}</div>
                <div class="match-score">{{ getSimulatedScore(m) }}</div>
                <div class="match-status" [ngClass]="(m.status||'PENDING').toLowerCase()">{{ m.status || 'PENDING' }}</div>
              </div>
              <div class="bet-detail-actions">
                <button class="ud-btn-sm" (click)="closeBetDetail()">Close</button>
                <button class="ud-btn-sm danger" *ngIf="canCashout(activeBetDetail)" (click)="cashout(activeBetId)">Cashout UGX {{ calculateCashoutAmount(activeBetDetail) | number:'1.0-0' }}</button>
              </div>
            </div>
          </div>

          <div *ngIf="tab==='profile'">
            <h3>Profile Information</h3>
            <div class="form-group">
              <label>Full Name</label>
              <input type="text" [(ngModel)]="profileForm.name" placeholder="Enter your full name" />
            </div>
            <div class="form-group">
              <label>Phone Number</label>
              <input type="tel" [(ngModel)]="profileForm.phone" placeholder="Enter your phone number" />
            </div>
            <div class="form-group">
              <label>Email Address</label>
              <input type="email" [value]="user?.email" disabled placeholder="Email cannot be changed" />
            </div>
            <button class="ud-btn" (click)="saveProfile()">Save Changes</button>
          </div>

          <div *ngIf="tab==='settings'">
            <h3>Account Settings</h3>
            
            <div class="settings-section">
              <h5>Change Password</h5>
              <div class="form-group">
                <label>New Password</label>
                <input type="password" [(ngModel)]="newPassword" placeholder="Enter new password" />
              </div>
              <button class="ud-btn" (click)="promptReAuth('password')">Update Password</button>
            </div>

            <hr />

            <div class="settings-section">
              <h5>Change Email</h5>
              <div class="form-group">
                <label>New Email Address</label>
                <input type="email" [(ngModel)]="newEmail" placeholder="Enter new email address" />
              </div>
              <button class="ud-btn" (click)="promptReAuth('email')">Update Email</button>
            </div>

            <hr />

            <div class="settings-section">
              <h5>Danger Zone</h5>
              <p style="color: var(--text-muted); font-size: 12px; margin-bottom: 12px;">This action cannot be undone. Your account and all data will be permanently deleted.</p>
              <button class="danger" (click)="deleteAccount()">Delete Account Permanently</button>
            </div>
          </div>
        </div>
      </div>

      <div *ngIf="showReAuthModal" class="reauth-modal">
        <div class="reauth-content">
          <h3>Confirm Your Password</h3>
          <p>Please enter your password to proceed with {{ reAuthAction === 'password' ? 'changing your password' : 'changing your email' }}</p>
          <input type="password" [(ngModel)]="reAuthPassword" placeholder="Enter your password" />
          <div class="reauth-actions">
            <button (click)="cancelReAuth()">Cancel</button>
            <button (click)="confirmReAuth()">Confirm</button>
          </div>
        </div>
      </div>
    </div>
  `,
  styles: [
    `
    :host {
      --primary: #c024bc;
      --darker: #020617;
      --dark: #0f172a;
      --text: #e2e8f0;
      --text-secondary: #cbd5e1;
      --text-muted: #94a3b8;
      --border: #334155;
      --bg-light: #1a1f36;
      --success: #16a34a;
      --warning: #f97316;
      --error: #ef4444;
    }

    .ud-overlay {
      position: fixed;
      inset: 0;
      background: rgba(2, 6, 23, 0.7);
      display: flex;
      align-items: center;
      justify-content: center;
      z-index: 140;
      backdrop-filter: blur(4px);
    }

    .ud-card {
      width: 420px;
      max-width: 94vw;
      background: linear-gradient(180deg, #1a2744 0%, #0f172a 100%);
      border-radius: 12px;
      padding: 0;
      border: 1px solid rgba(255, 255, 255, 0.08);
      color: var(--text);
      position: relative;
      max-height: 90vh;
      overflow: hidden;
      display: flex;
      flex-direction: column;
      box-shadow: 0 20px 60px rgba(0, 0, 0, 0.4);
    }

    .ud-card.large {
      width: 920px;
    }

    .ud-close {
      position: absolute;
      right: 16px;
      top: 16px;
      background: none;
      border: none;
      color: var(--text-muted);
      cursor: pointer;
      font-size: 24px;
      padding: 0;
      width: 32px;
      height: 32px;
      display: flex;
      align-items: center;
      justify-content: center;
      border-radius: 6px;
      transition: all 0.2s;
      z-index: 10;
    }

    .ud-close:hover {
      background: rgba(255, 255, 255, 0.1);
      color: var(--text);
    }

    .ud-header {
      display: flex;
      align-items: center;
      gap: 16px;
      padding: 24px;
      border-bottom: 1px solid rgba(255, 255, 255, 0.06);
      background: linear-gradient(180deg, rgba(192, 36, 188, 0.08) 0%, transparent 100%);
    }

    .ud-avatar {
      width: 80px;
      height: 80px;
      border-radius: 50%;
      object-fit: cover;
      border: 3px solid var(--primary);
      flex-shrink: 0;
    }

    .ud-meta {
      display: flex;
      flex-direction: column;
      gap: 4px;
    }

    .ud-name {
      font-weight: 700;
      font-size: 18px;
      color: var(--text);
    }

    .ud-balance {
      color: var(--primary);
      font-weight: 800;
      font-size: 16px;
    }

    .ud-tabs {
      display: flex;
      gap: 4px;
      padding: 12px 16px;
      border-bottom: 1px solid rgba(255, 255, 255, 0.06);
      background: rgba(0, 0, 0, 0.2);
      overflow-x: auto;
    }

    .ud-tabs button {
      padding: 10px 16px;
      border-radius: 8px;
      background: transparent;
      border: 1px solid rgba(255, 255, 255, 0.08);
      color: var(--text-muted);
      font-size: 13px;
      font-weight: 600;
      cursor: pointer;
      white-space: nowrap;
      transition: all 0.2s;
    }

    .ud-tabs button:hover {
      border-color: rgba(192, 36, 188, 0.3);
      color: var(--text-secondary);
    }

    .ud-tabs button.active {
      background: rgba(192, 36, 188, 0.2);
      border-color: var(--primary);
      color: var(--primary);
    }

    .ud-body {
      flex: 1;
      overflow-y: auto;
      padding: 24px;
    }

    .ud-body h3 {
      margin: 0 0 16px 0;
      font-size: 16px;
      font-weight: 700;
      color: var(--text);
    }

    .ud-body h4 {
      margin: 20px 0 12px 0;
      font-size: 13px;
      font-weight: 700;
      color: var(--text-secondary);
      text-transform: uppercase;
      letter-spacing: 0.5px;
    }

    /* Wallet Tab */
    .wallet-grid {
      display: grid;
      grid-template-columns: 1fr 1fr;
      gap: 16px;
      margin-bottom: 24px;
    }

    .wallet-balance {
      background: rgba(192, 36, 188, 0.1);
      padding: 8px;
      border-radius: 6px;
      border: 1px solid rgba(192, 36, 188, 0.2);
    }

    .wallet-balance .label {
      font-size: 9px;
      color: var(--text-muted);
      margin-bottom: 2px;
      text-transform: uppercase;
      font-weight: 600;
    }

    .wallet-balance .value {
      font-size: 14px;
      font-weight: 700;
      color: var(--primary);
      margin-bottom: 0;
    }

    .wallet-balance .value-local {
      font-size: 12px;
      color: var(--text-secondary);
    }

    .wallet-actions {
      background: rgba(255, 255, 255, 0.02);
      padding: 20px;
      border-radius: 10px;
      border: 1px solid rgba(255, 255, 255, 0.06);
      display: flex;
      flex-direction: column;
      gap: 12px;
    }

    .wallet-actions label {
      font-size: 12px;
      color: var(--text-secondary);
      font-weight: 600;
      text-transform: uppercase;
    }

    .wallet-actions input {
      background: rgba(0, 0, 0, 0.3);
      border: 1px solid rgba(255, 255, 255, 0.08);
      color: var(--text);
      padding: 10px 12px;
      border-radius: 6px;
      font-size: 13px;
    }

    .wallet-actions input:focus {
      outline: none;
      border-color: var(--primary);
      background: rgba(192, 36, 188, 0.05);
    }

    .method-selection {
      display: flex;
      gap: 8px;
    }

    .method-option {
      flex: 1;
      padding: 10px;
      border: 1px solid rgba(255, 255, 255, 0.08);
      border-radius: 6px;
      background: rgba(0, 0, 0, 0.3);
      color: var(--text-secondary);
      cursor: pointer;
      text-align: center;
      font-size: 12px;
      transition: all 0.2s;
    }

    .method-option:hover {
      border-color: var(--primary);
      color: var(--text);
    }

    .method-option.selected {
      background: rgba(192, 36, 188, 0.2);
      border-color: var(--primary);
      color: var(--primary);
    }

    .tx-list {
      max-height: 240px;
      overflow-y: auto;
      border: 1px solid rgba(255, 255, 255, 0.06);
      border-radius: 8px;
      background: rgba(0, 0, 0, 0.15);
    }

    .tx-item {
      padding: 12px 16px;
      border-bottom: 1px solid rgba(255, 255, 255, 0.04);
      display: flex;
      justify-content: space-between;
      align-items: center;
      font-size: 13px;
    }

    .tx-item:last-child {
      border-bottom: none;
    }

    .tx-item .muted {
      color: var(--text-muted);
      font-size: 11px;
    }

    /* My Bets Tab */
    .bet-filters {
      display: flex;
      gap: 8px;
      margin-bottom: 16px;
      overflow-x: auto;
    }

    .bet-filters button {
      padding: 8px 12px;
      border-radius: 6px;
      border: 1px solid rgba(255, 255, 255, 0.1);
      background: rgba(255, 255, 255, 0.02);
      color: var(--text-muted);
      font-size: 12px;
      font-weight: 600;
      cursor: pointer;
      white-space: nowrap;
      transition: all 0.2s;
    }

    .bet-filters button:hover {
      background: rgba(192, 36, 188, 0.15);
      border-color: var(--primary);
      color: var(--primary);
    }

    .bet-filters button.active {
      background: var(--primary);
      border-color: var(--primary);
      color: white;
    }

    .bets-list {
      display: flex;
      flex-direction: column;
      gap: 12px;
      margin-bottom: 16px;
    }

    .bet-card {
      border-radius: 10px;
      padding: 16px;
      background: rgba(255, 255, 255, 0.03);
      border: 1px solid rgba(255, 255, 255, 0.08);
      transition: all 0.2s;
    }

    .bet-card:hover {
      background: rgba(255, 255, 255, 0.06);
      border-color: rgba(192, 36, 188, 0.3);
    }

    .bet-top {
      display: flex;
      justify-content: space-between;
      align-items: center;
      margin-bottom: 12px;
    }

    .bet-top > div:first-child {
      font-weight: 700;
      font-size: 13px;
      color: var(--text);
    }

    .status {
      padding: 4px 10px;
      border-radius: 20px;
      font-size: 11px;
      font-weight: 600;
    }

    .status.PENDING {
      background: rgba(249, 115, 22, 0.2);
      color: #f97316;
    }

    .status.WON {
      background: rgba(22, 163, 74, 0.2);
      color: var(--success);
    }

    .status.LOSE {
      background: rgba(239, 68, 68, 0.2);
      color: var(--error);
    }

    .status.CASHED_OUT {
      background: rgba(14, 165, 164, 0.2);
      color: #0ea5a4;
    }

    .bet-body {
      display: grid;
      grid-template-columns: 1fr 1fr;
      gap: 12px;
      padding: 12px;
      background: rgba(0, 0, 0, 0.2);
      border-radius: 6px;
      margin-bottom: 12px;
      font-size: 12px;
    }

    .bet-body > div {
      color: var(--text-secondary);
    }

    .bet-actions {
      display: flex;
      gap: 8px;
    }

    .bet-actions button {
      flex: 1;
      padding: 8px 12px;
      border-radius: 6px;
      border: none;
      background: rgba(192, 36, 188, 0.2);
      color: var(--primary);
      font-size: 12px;
      font-weight: 600;
      cursor: pointer;
      transition: all 0.2s;
    }

    .bet-actions button:hover {
      background: rgba(192, 36, 188, 0.35);
    }

    .bet-detail {
      margin-top: 16px;
      padding: 16px;
      background: rgba(192, 36, 188, 0.08);
      border: 1px solid rgba(192, 36, 188, 0.2);
      border-radius: 10px;
    }

    .bet-detail h4 {
      margin: 0 0 12px 0;
      font-size: 14px;
    }

    .match-row {
      display: flex;
      justify-content: space-between;
      align-items: center;
      padding: 10px 0;
      border-bottom: 1px solid rgba(255, 255, 255, 0.04);
      font-size: 12px;
    }

    .match-score {
      font-weight: bold;
      color: var(--primary);
    }

    .match-row:last-child {
      border-bottom: none;
    }

    .bet-detail-actions {
      display: flex;
      gap: 8px;
      margin-top: 12px;
    }

    .bet-detail-actions button {
      flex: 1;
      padding: 10px;
      border-radius: 6px;
      border: none;
      background: var(--primary);
      color: white;
      font-size: 12px;
      font-weight: 600;
      cursor: pointer;
      transition: all 0.2s;
    }

    .bet-detail-actions button:hover {
      opacity: 0.9;
    }

    /* Profile Tab */
    .form-group {
      margin-bottom: 16px;
    }

    .form-group label {
      display: block;
      font-size: 12px;
      font-weight: 600;
      color: var(--text-secondary);
      margin-bottom: 8px;
      text-transform: uppercase;
    }

    .form-group input {
      width: 100%;
      padding: 12px;
      background: rgba(0, 0, 0, 0.3);
      border: 1px solid rgba(255, 255, 255, 0.08);
      color: var(--text);
      border-radius: 6px;
      font-size: 13px;
      box-sizing: border-box;
    }

    .form-group input:focus {
      outline: none;
      border-color: var(--primary);
      background: rgba(192, 36, 188, 0.05);
    }

    .form-group input:disabled {
      background: rgba(255, 255, 255, 0.02);
      color: var(--text-muted);
      cursor: not-allowed;
    }

    /* Settings Tab */
    .settings-section {
      margin-bottom: 24px;
    }

    .settings-section h5 {
      margin: 0 0 12px 0;
      font-size: 12px;
      font-weight: 700;
      color: var(--text-muted);
      text-transform: uppercase;
      letter-spacing: 0.5px;
    }

    .ud-btn {
      padding: 10px 16px;
      border-radius: 6px;
      border: none;
      background: var(--primary);
      color: white;
      font-size: 12px;
      font-weight: 600;
      cursor: pointer;
      transition: all 0.2s;
      width: 100%;
    }

    .ud-btn:hover:not(:disabled) {
      opacity: 0.9;
      transform: translateY(-1px);
    }

    .ud-btn:disabled {
      opacity: 0.5;
      cursor: not-allowed;
    }

    .danger {
      background: var(--error);
      color: white;
      padding: 12px 16px;
      border-radius: 8px;
      border: none;
      font-weight: 600;
      width: 100%;
      cursor: pointer;
      transition: all 0.2s;
      font-size: 13px;
      margin-top: 12px;
    }

    .danger:hover {
      opacity: 0.9;
      transform: translateY(-1px);
    }

    .muted {
      color: var(--text-muted);
      text-align: center;
      padding: 24px;
      font-size: 13px;
    }

    /* Re-auth Modal */
    .reauth-modal {
      position: fixed;
      inset: 0;
      background: rgba(2, 6, 23, 0.85);
      display: flex;
      align-items: center;
      justify-content: center;
      z-index: 141;
      backdrop-filter: blur(4px);
    }

    .reauth-content {
      background: linear-gradient(180deg, #1a2744 0%, #0f172a 100%);
      padding: 32px;
      border-radius: 12px;
      border: 1px solid rgba(255, 255, 255, 0.08);
      max-width: 420px;
      width: 94vw;
      text-align: center;
      box-shadow: 0 20px 60px rgba(0, 0, 0, 0.4);
    }

    .reauth-content h3 {
      margin: 0 0 12px 0;
      color: var(--text);
      font-size: 18px;
    }

    .reauth-content p {
      color: var(--text-muted);
      font-size: 13px;
      margin: 0 0 16px 0;
    }

    .reauth-content input {
      width: 100%;
      padding: 12px;
      background: rgba(0, 0, 0, 0.3);
      border: 1px solid rgba(255, 255, 255, 0.08);
      color: var(--text);
      border-radius: 6px;
      font-size: 13px;
      box-sizing: border-box;
      margin-bottom: 16px;
    }

    .reauth-content input:focus {
      outline: none;
      border-color: var(--primary);
    }

    .reauth-actions {
      display: flex;
      gap: 12px;
    }

    .reauth-actions button {
      flex: 1;
      padding: 12px;
      border-radius: 6px;
      border: none;
      cursor: pointer;
      font-weight: 600;
      font-size: 13px;
      transition: all 0.2s;
    }

    .reauth-actions button:first-child {
      background: rgba(255, 255, 255, 0.1);
      color: var(--text);
    }

    .reauth-actions button:first-child:hover {
      background: rgba(255, 255, 255, 0.15);
    }

    .reauth-actions button:last-child {
      background: var(--primary);
      color: white;
    }

    .reauth-actions button:last-child:hover {
      opacity: 0.9;
    }

    hr {
      border: none;
      border-top: 1px solid rgba(255, 255, 255, 0.06);
      margin: 20px 0;
    }

    @media (max-width: 1024px) {
      .ud-card.large {
        width: 94vw;
      }

      .wallet-grid {
        grid-template-columns: 1fr;
      }
    }

    @media (max-width: 768px) {
      .ud-body {
        padding: 16px;
      }

      .bet-body {
        grid-template-columns: 1fr;
      }
    }
    `
  ]
})
export class UserDashboardComponent implements OnInit, OnDestroy {
  @Output() closeDashboard = new EventEmitter<void>();
  user: any = null;
  bets: any = {};
  transactions: any[] = [];
  tab: 'wallet'|'mybets'|'profile'|'settings' = 'wallet';
  betFilter: 'active'|'won'|'lost'|'cashed'|'virtual' = 'active';
  Object = Object; // expose Object for template

  // forms
  depositAmount = 0;
  withdrawAmount = 0;
  depositMethod: 'mobile' | 'card' = 'mobile';
  withdrawMethod: 'mobile' | 'card' = 'mobile';
  phoneNumber: string = '';
  cardNumber: string = '';
  profileForm: any = { name: '', phone: '' };
  newPassword = '';
  newEmail = '';
  reAuthPassword = '';
  showReAuthModal = false;
  reAuthAction: 'password' | 'email' | null = null;

  activeBetDetail: any = null;
  activeBetId: string | null = null;
  cashoutAmounts: { [betId: string]: number } = {};
  private cashoutInterval: any;

  private subs: Subscription[] = [];

  constructor(private auth: AuthService, private fb: FirebaseService, private toast: ToastService) {}

  ngOnInit() {
    this.subs.push(this.auth.userChanges.subscribe(u => {
      this.user = u;
      this.profileForm = { name: u?.name || '', phone: u?.phone || '' };
      if (u && u.id) {
        this.fb.listenUserBets(u.id, (val:any) => {
          this.bets = val || {};
          this.updateCashoutAmounts();
        });
        this.fb.listenTransactions(u.id, (val:any) => this.transactions = this.txArray(val));
      }
    }));

    // Update cashout amounts every 5 seconds
    this.cashoutInterval = setInterval(() => {
      this.updateCashoutAmounts();
    }, 5000);
  }

  ngOnDestroy() {
    this.subs.forEach(s => s.unsubscribe());
    if (this.cashoutInterval) {
      clearInterval(this.cashoutInterval);
    }
  }

  close() { this.closeDashboard.emit(); }

  toUGX(amount?: number) { 
    if (!amount) return 0; 
    return amount; // already in UGX 
  }

  // helpers
  betIds(obj:any) { return Object.keys(obj || {}); }

  updateCashoutAmounts() {
    for (const id of Object.keys(this.bets)) {
      this.cashoutAmounts[id] = this.calculateCashoutAmount(this.bets[id]);
    }
  }

  statusClass(status?: string) { return (status||'PENDING').toUpperCase(); }

  get filteredBets() {
    const allIds = Object.keys(this.bets);
    if (this.betFilter === 'active') {
      return allIds.filter(id => {
        const status = (this.bets[id].status || 'PENDING').toUpperCase();
        return status === 'PENDING' || status === 'ACTIVE';
      });
    } else if (this.betFilter === 'won') {
      return allIds.filter(id => (this.bets[id].status || '').toUpperCase() === 'WON');
    } else if (this.betFilter === 'lost') {
      return allIds.filter(id => (this.bets[id].status || '').toUpperCase() === 'LOSE');
    } else if (this.betFilter === 'cashed') {
      return allIds.filter(id => (this.bets[id].status || '').toUpperCase() === 'CASHED_OUT');
    } else if (this.betFilter === 'virtual') {
      // Assuming virtual is a separate type, but for now, return empty or implement if needed
      return allIds.filter(id => this.bets[id].type === 'virtual'); // if type exists
    }
    return allIds; // default all
  }

  getSimulatedScore(match: any) {
    // Simulate a score based on match id
    const seed = match.matchId.charCodeAt(0) + match.matchId.length;
    const home = Math.floor((seed * 7) % 4); // 0-3
    const away = Math.floor((seed * 11) % 4);
    return `${home}-${away}`;
  }

  canCashout(bet:any) {
    if (!bet) return false;
    const status = (bet.status||'PENDING').toUpperCase();
    if (status !== 'PENDING' && status !== 'ACTIVE') return false;

    // Disable if predicted to lose (cashout amount is minimal)
    const cashoutAmount = this.calculateCashoutAmount(bet);
    const stake = bet.stakeUGX || 0;
    return cashoutAmount > stake * 0.3; // allow if more than 30% of stake
  }

  openBetDetail(id:string) {
    this.activeBetId = id;
    this.activeBetDetail = this.bets[id];
  }
  closeBetDetail() { this.activeBetId = null; this.activeBetDetail = null; }

  async cashout(betIdOrObj:any) {
    const id = typeof betIdOrObj === 'string' ? betIdOrObj : (this.activeBetId || null);
    const uid = this.user?.id;
    if (!id || !uid) return;
    const bet = this.bets[id];
    if (!bet) return;

    const amountUGX = this.calculateCashoutAmount(bet);
    try {
      await this.fb.cashoutUserBet(uid, id, { amountUGX });
      // Update balance
      const newBalance = (this.user?.balanceUGX || 0) + amountUGX;
      await this.fb.updateUserProfile(uid, { balanceUGX: newBalance });
      this.bets[id].status = 'CASHED_OUT';
      this.toast.success(`Cashed out: UGX ${Math.round(amountUGX).toLocaleString()}`);
    } catch (e:any) {
      this.toast.error('Cashout failed: ' + (e.message||e));
    }
  }

  calculateCashoutAmount(bet:any) {
    const stake = bet.stakeUGX || 0;
    const payout = bet.payoutUGX || stake;
    const matches = bet.matches || [];
    const total = matches.length || 1;
    const decided = matches.filter((m:any) => m.status && m.status !== 'PENDING');
    const lost = decided.filter((m:any) => m.status === 'LOSE').length;

    if (lost > 0) {
      // Penalty: -50% for each 1000 stake
      const penalty = Math.floor(stake / 1000) * 500;
      return Math.max(0, stake - penalty);
    }

    // Simulate progress based on time elapsed (90 minutes match)
    const elapsed = Date.now() - (bet.createdAt || Date.now());
    const matchDuration = 90 * 60 * 1000; // 90 minutes
    const progress = Math.min(1, elapsed / matchDuration);

    // Determine status based on progress
    let status = 'ongoing';
    if (progress > 0.8) {
      status = Math.random() > 0.5 ? 'winning' : 'losing';
    }

    if (status === 'losing') {
      const penalty = Math.floor(stake / 1000) * 500;
      return Math.max(0, stake - penalty);
    } else if (status === 'winning') {
      const bonus = (payout - stake) * progress * 0.9;
      return Math.round(stake + bonus);
    } else {
      // ongoing
      const partial = (payout - stake) * progress * 0.5;
      return Math.round(stake + partial);
    }
  }

  async deposit() {
    if (this.depositAmount <= 0) {
      this.toast.warning('Enter a valid amount');
      return;
    }
    const uid = this.user?.id;
    if (!uid) return;
    try {
      await this.fb.depositToUser(uid, Number(this.depositAmount));
      this.toast.success(`Deposit successful: UGX ${Math.round(this.depositAmount).toLocaleString()}`);
      this.depositAmount = 0;
    } catch (e: any) {
      this.toast.error('Deposit failed: ' + (e.message || e));
    }
  }

  async withdraw() {
    if (this.withdrawAmount <= 0) {
      this.toast.warning('Enter a valid amount');
      return;
    }
    if (this.withdrawAmount > (this.user?.balanceUGX || 0)) {
      this.toast.error('Insufficient balance');
      return;
    }
    const uid = this.user?.id;
    if (!uid) return;
    try {
      await this.fb.withdrawFromUser(uid, Number(this.withdrawAmount));
      this.toast.success(`Withdrawal successful: UGX ${Math.round(this.withdrawAmount).toLocaleString()}`);
      this.withdrawAmount = 0;
    } catch (e: any) {
      this.toast.error('Withdrawal failed: ' + (e.message || e));
    }
  }

  txArray(obj:any) {
    if (!obj) return [];
    return Object.keys(obj).map(k => obj[k]).sort((a:any,b:any)=>b.date - a.date);
  }

  // profile
  async saveProfile() {
    const uid = this.user?.id;
    if (!uid) return;
    if (!this.profileForm.name || this.profileForm.name.trim() === '') {
      this.toast.warning('Name is required');
      return;
    }
    try {
      await this.fb.updateUserProfile(uid, { name: this.profileForm.name, phone: this.profileForm.phone });
      this.toast.success('Profile updated');
    } catch (e:any) { 
      this.toast.error('Update failed: '+(e.message||e)); 
    }
  }

  // sensitive actions with re-auth
  promptReAuth(action: 'password' | 'email') {
    if (action === 'password' && !this.newPassword) {
      this.toast.warning('Enter a new password');
      return;
    }
    if (action === 'email' && !this.newEmail) {
      this.toast.warning('Enter a new email');
      return;
    }
    this.reAuthAction = action;
    this.showReAuthModal = true;
  }

  async confirmReAuth() {
    if (!this.reAuthPassword) {
      this.toast.warning('Enter your password');
      return;
    }
    if (this.reAuthAction === 'password') {
      await this.doChangePassword();
    } else if (this.reAuthAction === 'email') {
      await this.doChangeEmail();
    }
    this.cancelReAuth();
  }

  cancelReAuth() {
    this.showReAuthModal = false;
    this.reAuthPassword = '';
    this.reAuthAction = null;
  }

  async doChangePassword() {
    try {
      await this.fb.changePassword(this.newPassword);
      this.toast.success('Password changed successfully');
      this.newPassword='';
    } catch (e:any) { 
      this.toast.error('Change password failed: '+(e.message||e)); 
    }
  }

  async doChangeEmail() {
    try {
      await this.fb.changeEmail(this.newEmail);
      const uid = this.user?.id;
      if (uid) await this.fb.updateUserProfile(uid, { email: this.newEmail });
      this.toast.success('Email changed successfully');
      this.newEmail='';
    } catch (e:any) { 
      this.toast.error('Change email failed: '+(e.message||e)); 
    }
  }

  async deleteAccount() {
    if (!confirm('Delete your account permanently? This cannot be undone.')) return;
    try {
      await this.fb.deleteAccount();
      this.toast.success('Account deleted. Redirecting...');
      setTimeout(() => window.location.reload(), 1000);
    } catch (e:any) { 
      this.toast.error('Delete failed: '+(e.message||e)); 
    }
  }
}
