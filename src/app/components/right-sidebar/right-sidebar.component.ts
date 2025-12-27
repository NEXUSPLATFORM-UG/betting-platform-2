import { Component, OnInit, OnDestroy, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { BetSelection } from '../../models/betting.model';
import { BetSlipService } from '../../services/bet-slip.service';
import { AuthService } from '../../services/auth.service';
import { FirebaseService } from '../../services/firebase.service';
import { ToastService } from '../../services/toast.service';
import { Subscription } from 'rxjs';

@Component({
  selector: 'app-right-sidebar',
  standalone: true,
  imports: [CommonModule, FormsModule],
  template: `
    <aside class="right-sidebar">
      <div class="login-section" *ngIf="!isLoggedIn">
        <div class="section-title">USER</div>
        <button class="btn-login">LOGIN</button>
        <button class="btn-register">REGISTER</button>
      </div>

      <div class="user-section" *ngIf="isLoggedIn">
        <div class="user-header">
          <span class="username">{{ currentUser?.name || 'User Name' }}</span>
          <button class="btn-logout">↗</button>
        </div>
        <div class="balance">
          <span class="label">Balance</span>
          <span class="amount">UGX {{ (currentUser?.balanceUGX || 0) | number:'1.0-0' }}</span>
        </div>
      </div>

      <div class="bet-slip">
        <div class="slip-header">
          <h3 class="title">BET SLIP</h3>
          <button class="btn-close">×</button>
        </div>

        <div class="slip-content">
          <div *ngIf="selectedBets.length === 0" class="empty-slip">
            <p>No selections</p>
            <p class="text-xs text-muted">Click odds to add bets</p>
          </div>

          <div *ngIf="selectedBets.length > 0" class="selections-scroll">
            <div class="selection" *ngFor="let bet of selectedBets; let i = index">
              <div class="selection-header">
                <span class="match">{{ bet.matchDescription }}</span>
                <button class="btn-remove" (click)="removeBet(i)">×</button>
              </div>
              <div class="selection-odds">
                <span class="odds-label">{{ bet.oddsType }}</span>
                <span class="odds-value">{{ bet.oddsValue }}</span>
              </div>
            </div>
          </div>

          <div *ngIf="selectedBets.length > 0" class="bet-options-fixed">
            <div class="divider"></div>

            <div class="bet-options">
              <div class="option">
                <label>System</label>
                <select class="select-input">
                  <option>Single</option>
                  <option>Parlay</option>
                  <option>System 2/3</option>
                </select>
              </div>

              <div class="option">
                <label>Stake (UGX)</label>
                <input 
                  type="number" 
                  class="input-stake" 
                  [(ngModel)]="stake" 
                  placeholder="UGX 1000"
                  min="100"
                  max="1000000000"
                  step="100"
                >
              </div>

              <div class="option">
                <label>Odds</label>
                <span class="odds-display">{{ totalOdds.toFixed(2) }}</span>
              </div>

              <div class="option">
                <label>Potential Return (UGX)</label>
                <span class="return-display">UGX {{ (potentialReturn || 0) | number:'1.0-0' }}</span>
              </div>
            </div>

            <button class="btn-login-to-bet" *ngIf="!isLoggedIn" (click)="loginToBet()">LOGIN TO BET</button>
            <button class="btn-place-bet" *ngIf="isLoggedIn" (click)="placeBet()">PLACE BET</button>
          </div>
        </div>
      </div>

      <div class="promotional-banner">
        <div class="banner-content">
          <h4>FIRST BET</h4>
          <p class="bonus-text">BONUS</p>
        </div>
        <img src="data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 100 80'%3E%3Crect fill='%23d946ef' width='100' height='80'/%3E%3C/svg%3E" alt="Bonus" class="bonus-img">
      </div>
    </aside>
  `,
  styles: [`
    :host {
      --primary: #c024bc;
      --primary-light: #d946ef;
      --darker: #020617;
      --dark: #0f172a;
      --text: #e2e8f0;
      --text-secondary: #cbd5e1;
      --text-muted: #94a3b8;
      --border: #334155;
      --bg-light: #1a1f36;
      --bg-hover: #1e293b;
    }

    .right-sidebar {
      width: 280px;
      background: var(--dark);
      border-left: 1px solid var(--border);
      overflow-y: auto;
      overflow-x: hidden;
      height: 100%;
      display: flex;
      flex-direction: column;
      gap: 0.75rem;
      padding: 0.75rem;

      &::-webkit-scrollbar {
        width: 6px;
      }

      &::-webkit-scrollbar-thumb {
        background: var(--border);
        border-radius: 3px;
      }
    }

    .login-section,
    .user-section,
    .bet-slip,
    .promotional-banner {
      background: var(--bg-light);
      border: 1px solid var(--border);
      border-radius: 4px;
      overflow: hidden;
    }

    .section-title {
      font-size: 10px;
      font-weight: 700;
      color: var(--text-muted);
      text-transform: uppercase;
      letter-spacing: 0.5px;
      padding: 0.5rem;
      background: var(--dark);
      border-bottom: 1px solid var(--border);
    }

    .btn-login,
    .btn-register {
      width: 100%;
      padding: 0.5rem;
      border: none;
      border-bottom: 1px solid var(--border);
      background: none;
      color: var(--text);
      cursor: pointer;
      font-size: 11px;
      font-weight: 600;
      transition: all 0.2s;

      &:hover {
        background: var(--bg-hover);
      }

      &:last-child {
        border-bottom: none;
      }
    }

    .btn-login {
      color: var(--primary);
      background: rgba(192, 36, 188, 0.1);

      &:hover {
        background: rgba(192, 36, 188, 0.2);
      }
    }

    .btn-register {
      border-top: 1px solid var(--border);
      color: white;
      background: var(--primary);

      &:hover {
        opacity: 0.9;
      }
    }

    .user-header {
      display: flex;
      justify-content: space-between;
      align-items: center;
      padding: 0.5rem;
      border-bottom: 1px solid var(--border);
      background: var(--dark);
    }

    .username {
      font-size: 12px;
      font-weight: 600;
      color: var(--text);
    }

    .btn-logout {
      background: none;
      border: none;
      color: var(--text-muted);
      cursor: pointer;
      font-size: 14px;
      padding: 0;
      width: 20px;
      height: 20px;
      display: flex;
      align-items: center;
      justify-content: center;

      &:hover {
        color: var(--primary);
      }
    }

    .balance {
      padding: 0.5rem;
      text-align: center;
      border-bottom: 1px solid var(--border);

      .label {
        display: block;
        font-size: 10px;
        color: var(--text-muted);
        margin-bottom: 0.25rem;
      }

      .amount {
        display: block;
        font-size: 14px;
        font-weight: 700;
        color: var(--primary);
      }
    }

    .slip-header {
      display: flex;
      justify-content: space-between;
      align-items: center;
      padding: 0.5rem;
      background: var(--dark);
      border-bottom: 1px solid var(--border);

      .title {
        font-size: 11px;
        font-weight: 700;
        color: var(--text);
        margin: 0;
      }

      .btn-close {
        background: none;
        border: none;
        color: var(--text-muted);
        cursor: pointer;
        font-size: 18px;
        padding: 0;
        width: 20px;
        height: 20px;

        &:hover {
          color: var(--primary);
        }
      }
    }

    .slip-content {
      padding: 0.5rem;
    }

    .selections-scroll {
      max-height: 200px;
      overflow-y: auto;
      margin-bottom: 0.5rem;

      &::-webkit-scrollbar {
        width: 4px;
      }

      &::-webkit-scrollbar-thumb {
        background: var(--border);
      }
    }

    .empty-slip {
      text-align: center;
      padding: 1rem 0;
      color: var(--text-muted);

      p {
        margin: 0;
        font-size: 12px;

        &.text-xs {
          font-size: 10px;
          color: var(--text-muted);
          margin-top: 0.25rem;
        }
      }
    }

    .selections {
      margin-bottom: 0.5rem;
    }

    .selection {
      margin-bottom: 0.5rem;
      padding: 0.5rem;
      background: var(--dark);
      border-radius: 3px;
      border: 1px solid var(--border);

      .selection-header {
        display: flex;
        justify-content: space-between;
        align-items: flex-start;
        margin-bottom: 0.3rem;

        .match {
          font-size: 11px;
          color: var(--text);
          flex: 1;
          word-break: break-word;
        }

        .btn-remove {
          background: none;
          border: none;
          color: var(--text-muted);
          cursor: pointer;
          font-size: 16px;
          padding: 0;
          margin-left: 0.25rem;
          flex-shrink: 0;

          &:hover {
            color: var(--danger, #ef4444);
          }
        }
      }

      .selection-odds {
        display: flex;
        justify-content: space-between;
        align-items: center;
        font-size: 10px;

        .odds-label {
          color: var(--text-muted);
        }

        .odds-value {
          color: var(--primary);
          font-weight: 600;
        }
      }
    }

    .divider {
      height: 1px;
      background: var(--border);
      margin: 0.5rem 0;
    }

    .bet-options {
      margin-bottom: 0.5rem;
    }

    .option {
      margin-bottom: 0.5rem;
      font-size: 10px;

      label {
        display: block;
        color: var(--text-muted);
        margin-bottom: 0.2rem;
        font-weight: 500;
      }

      .select-input,
      .input-stake {
        width: 100%;
        padding: 0.3rem;
        background: var(--dark);
        border: 1px solid var(--border);
        color: var(--text);
        border-radius: 2px;
        font-size: 10px;
        font-family: inherit;

        &:focus {
          outline: none;
          border-color: var(--primary);
        }
      }

      .odds-display,
      .return-display {
        display: block;
        padding: 0.3rem;
        background: var(--dark);
        border: 1px solid var(--border);
        border-radius: 2px;
        font-weight: 600;
        color: var(--primary);
      }

      .return-display {
        color: var(--success, #22c55e);
      }
    }

    .btn-login-to-bet,
    .btn-place-bet {
      width: 100%;
      padding: 0.5rem;
      border: none;
      border-radius: 3px;
      font-size: 11px;
      font-weight: 600;
      cursor: pointer;
      transition: all 0.2s;
    }

    .btn-login-to-bet {
      background: var(--primary);
      color: white;

      &:hover {
        opacity: 0.9;
      }
    }

    .btn-place-bet {
      background: var(--primary);
      color: white;

      &:hover {
        opacity: 0.9;
      }
    }

    .promotional-banner {
      margin-top: auto;
      padding: 1rem;
      text-align: center;
      background: linear-gradient(135deg, var(--primary-light) 0%, var(--primary) 100%);
      border: none;
      color: white;
      position: relative;
      overflow: hidden;

      .banner-content {
        position: relative;
        z-index: 2;

        h4 {
          margin: 0;
          font-size: 12px;
          font-weight: 700;
          letter-spacing: 1px;
        }

        .bonus-text {
          margin: 0.25rem 0 0 0;
          font-size: 16px;
          font-weight: 700;
        }
      }

      .bonus-img {
        position: absolute;
        right: 0;
        bottom: 0;
        width: 80px;
        height: 60px;
        opacity: 0.3;
      }
    }

    @media (max-width: 1200px) {
      .right-sidebar {
        width: 240px;
        padding: 0.5rem;
        gap: 0.5rem;
      }

      .slip-content {
        max-height: 300px;
      }
    }

    @media (max-width: 1024px) {
      .right-sidebar {
        width: 220px;
      }
    }

    @media (max-width: 768px) {
      .right-sidebar {
        width: 200px;
        font-size: 11px;
      }

      .option label {
        font-size: 9px;
      }

      .select-input,
      .input-stake {
        font-size: 9px;
      }
    }

    @media (max-width: 640px) {
      .right-sidebar {
        width: 100%;
        max-width: 280px;
        height: auto;
        flex-direction: row;
        overflow-x: auto;
        gap: 0.5rem;
      }

      .login-section,
      .user-section,
      .bet-slip,
      .promotional-banner {
        flex: 0 0 auto;
        width: 200px;
      }

      .slip-content {
        max-height: 250px;
      }
    }
  `]
})
export class RightSidebarComponent implements OnInit, OnDestroy {
  constructor(private betSlip: BetSlipService, private auth: AuthService, private fb: FirebaseService, private toast: ToastService, private cdr: ChangeDetectorRef) {}
  isLoggedIn = false;
  selectedBets: BetSelection[] = [];
  subs: Subscription[] = [];
  stake: number = 1000;
  totalOdds = 0;
  potentialReturn = 0;
  currentUser: any = null;
  placing: boolean = false;
  showSuccessModal: boolean = false;

  removeBet(index: number) {
    const sel = this.selectedBets[index];
    if (sel) {
      this.betSlip.remove(sel.matchId, sel.oddsType);
    }
  }

  calculateOdds() {
    if (this.selectedBets.length === 0) {
      this.totalOdds = 0;
      this.potentialReturn = 0;
      return;
    }

    this.totalOdds = this.selectedBets.reduce((acc, bet) => acc * bet.oddsValue, 1);
    this.potentialReturn = (this.stake * this.totalOdds).toFixed(2) as any;
  }

  addBet(bet: BetSelection) {
    this.betSlip.add(bet);
  }
  
  ngOnInit() {
    this.subs.push(this.betSlip.selections.subscribe(s => {
      this.selectedBets = s;
      this.calculateOdds();
    }));
    this.subs.push(this.auth.userChanges.subscribe(u => {
      this.currentUser = u;
      this.isLoggedIn = !!u;
      this.cdr.detectChanges();
    }));
  }

  ngOnDestroy() { this.subs.forEach(s => s.unsubscribe()); }

  loginToBet() {
    this.auth.open('login');
  }

  async placeBet() {
    if (this.placing) return;
    this.placing = true;

    if (!this.currentUser || !this.currentUser.id) {
      this.toast.warning('Not logged in');
      this.placing = false;
      return;
    }
    if (this.selectedBets.length === 0) {
      this.toast.warning('Select at least one bet');
      this.placing = false;
      return;
    }
    if (!this.stake || this.stake < 100) {
      this.toast.warning('Minimum stake is 100 UGX');
      this.placing = false;
      return;
    }
    if (this.stake > 1000000000) {
      this.toast.warning('Maximum stake is 1,000,000,000 UGX');
      this.placing = false;
      return;
    }
    if (this.stake > (this.currentUser.balanceUGX || 0)) {
      this.toast.warning('Insufficient balance. Redirecting to deposit...');
      this.auth.openDashboard();
      this.placing = false;
      return;
    }

    try {
      const bet = {
        status: 'PENDING',
        stakeUGX: this.stake,
        payoutUGX: Math.round(this.stake * this.totalOdds),
        oddsTotal: this.totalOdds,
        matches: this.selectedBets.map(b => ({
          matchId: b.matchId,
          matchDescription: b.matchDescription,
          oddsType: b.oddsType,
          oddsValue: b.oddsValue,
          status: 'PENDING'
        })),
        createdAt: Date.now()
      };

      // deduct stake from balance immediately
      const newBal = this.currentUser.balanceUGX - this.stake;
      await this.fb.updateUserProfile(this.currentUser.id, { balanceUGX: newBal });
      this.auth.updateBalance(newBal);
      this.cdr.detectChanges();

      // update UI immediately
      this.betSlip.clearSelections();
      this.stake = 1000;
      this.toast.success('Bet placed!');
      this.showSuccessModal = true;
      this.calculateOdds();
      this.cdr.detectChanges();
      this.placing = false;
    } catch (e: any) {
      this.toast.error('Failed to place bet: ' + (e.message || e));
      this.placing = false;
    }
  }
}
