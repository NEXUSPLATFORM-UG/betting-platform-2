import { Component, OnDestroy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Subscription } from 'rxjs';
import { AuthService, AuthMode } from '../../services/auth.service';

@Component({
  selector: 'app-auth-modal',
  standalone: true,
  imports: [CommonModule],
  template: `
    <div class="auth-overlay" *ngIf="visible">
      <div class="auth-card">
        <button class="close" (click)="close()">✕</button>
        <div class="brand">BETWIN.</div>
        <h3 class="title">{{ mode === 'login' ? 'Login' : mode === 'register' ? 'Register' : 'Forgot Password' }}</h3>

        <form *ngIf="mode === 'login'" (submit)="onLogin($event, email.value, password.value)">
          <input #email placeholder="Email" type="email" required />
          <input #password placeholder="Password" type="password" required />
          <button class="primary" type="submit">Login</button>
          <a class="link forgot-link" (click)="forgotPassword()">Forgot password?</a>
          <div class="muted">Not yet registered? <a class="link" (click)="switchToRegister()">Register</a></div>
        </form>

        <form *ngIf="mode === 'register'" (submit)="onRegister($event, name.value, phone.value, email.value, password.value)">
          <input #name placeholder="Full name" type="text" required />
          <input #phone placeholder="Phone number" type="tel" required />
          <input #email placeholder="Email" type="email" required />
          <input #password placeholder="Password" type="password" required />
          <button class="primary" type="submit">Register</button>
          <div class="muted">Already have an account? <a class="link" (click)="switchToLogin()">Login</a></div>
        </form>

        <form *ngIf="mode === 'forgot'" (submit)="onForgotPassword($event, email.value)">
          <input #email placeholder="Email" type="email" required />
          <button class="primary" type="submit">Send Reset Link</button>
          <div class="muted"><a class="link" (click)="switchToLogin()">Back to Login</a></div>
        </form>
      </div>
    </div>
  `,
  styles: [`
    .auth-overlay{position:fixed;inset:0;background:rgba(2,6,23,0.6);display:flex;align-items:center;justify-content:center;z-index:120}
    .auth-card{width:300px;max-width:92vw;background:linear-gradient(180deg,#0f172a,#0b1220);border-radius:10px;padding:14px;border:1px solid rgba(255,255,255,0.04);box-shadow:0 8px 30px rgba(2,6,23,0.6);color:#e6eef8;position:relative}
    .close{position:absolute;right:8px;top:8px;background:transparent;border:none;color:#9fb0c8;font-size:14px;cursor:pointer}
    .brand{color:#c024bc;font-weight:700;margin-bottom:8px;font-size:16px}
    .title{margin:2px 0 8px 0;font-size:14px}
    form{display:flex;flex-direction:column;gap:8px}
    input{padding:8px;border-radius:6px;border:1px solid rgba(255,255,255,0.06);background:rgba(255,255,255,0.02);color:inherit}
    .primary{padding:8px;border-radius:6px;border:none;background:#c024bc;color:white;font-weight:600;cursor:pointer}
    .forgot-link{margin-top:8px;display:block}
    @media(max-width:420px){.auth-card{width:260px;padding:10px}}
  `]
})
export class AuthModalComponent implements OnDestroy {
  visible = false;
  mode: AuthMode = null;
  private sub: Subscription;

  constructor(private auth: AuthService) {
    this.sub = this.auth.changes.subscribe(s => {
      this.visible = s.show;
      this.mode = s.mode;
    });
  }

  close() { this.auth.close(); }

  async onLogin(e: Event, email?: string, password?: string) {
    e.preventDefault();
    if (!email || !password) return alert('Email and password required');
    try {
      await this.auth.loginWithEmail(email, password);
      this.close();
    } catch (err: any) {
      alert('Login failed: ' + (err.message || err));
    }
  }

  async onRegister(e: Event, name?: string, phone?: string, email?: string, password?: string) {
    e.preventDefault();
    if (!name || !email || !password) return alert('Name, email and password required');
    try {
      await this.auth.registerWithEmail(name, email, password, phone);
      this.close();
    } catch (err: any) {
      alert('Registration failed: ' + (err.message || err));
    }
  }

  async onForgotPassword(e: Event, email?: string) {
    e.preventDefault();
    if (!email) return alert('Email required');
    try {
      await this.auth.resetPassword(email);
      alert('Password reset link sent to ' + email);
      this.switchToLogin();
    } catch (err: any) {
      alert('Reset failed: ' + (err.message || err));
    }
  }

  forgotPassword() { this.auth.open('forgot'); }

  switchToRegister() { this.auth.open('register'); }
  switchToLogin() { this.auth.open('login'); }

  ngOnDestroy() { this.sub.unsubscribe(); }
}
