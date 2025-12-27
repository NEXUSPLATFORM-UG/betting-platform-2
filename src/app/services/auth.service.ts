import { Injectable, OnDestroy } from '@angular/core';
import { BehaviorSubject, Subscription } from 'rxjs';
import { FirebaseService } from './firebase.service';
import firebase from 'firebase/compat/app';
import 'firebase/compat/database';

const db = firebase.database();

export type AuthMode = 'login' | 'register' | 'forgot' | 'dashboard' | null;

export interface User {
  id: string;
  name: string;
  email: string;
  avatar?: string;
  phone?: string;
  balanceUGX: number; // balance in UGX only
}

@Injectable({ providedIn: 'root' })
export class AuthService implements OnDestroy {
  private state$ = new BehaviorSubject<{ show: boolean; mode: AuthMode }>({ show: false, mode: null });
  public changes = this.state$.asObservable();

  private user$ = new BehaviorSubject<User | null>(null);
  public userChanges = this.user$.asObservable();

  private dashboard$ = new BehaviorSubject<boolean>(false);
  public dashboardChanges = this.dashboard$.asObservable();

  private fbSub?: Subscription;
  private profileSub?: any;


  open(mode: Exclude<AuthMode, null>) { this.state$.next({ show: true, mode }); }
  close() { this.state$.next({ show: false, mode: null }); }

  openDashboard() { this.dashboard$.next(true); }
  closeDashboard() { this.dashboard$.next(false); }

  updateBalance(newBalance: number) {
    if (this.user$.value) {
      this.user$.next({ ...this.user$.value, balanceUGX: newBalance });
    }
  }

  constructor(private fb: FirebaseService) {
    // subscribe to firebase auth state and load user profile
    this.fbSub = this.fb.authChanges.subscribe(async (fbUser) => {
      // clean up previous listener
      if (this.profileSub) {
        db.ref(`users/${this.user$.value?.id}`).off('value', this.profileSub);
        this.profileSub = null;
      }

      if (!fbUser) {
        this.user$.next(null);
        return;
      }
      // load profile from realtime DB
      const profile = await this.fb.getUserProfile(fbUser.uid);
      const name = (profile && profile.name) || fbUser.email?.split('@')[0] || 'User';
      const email = fbUser.email || (profile && profile.email) || 'user@example.com';
      const avatar = (profile && profile.avatar) || `https://ui-avatars.com/api/?name=${encodeURIComponent(name)}&background=2b2f49&color=fff`;
      const balanceUGX = (profile && profile.balanceUGX) || 0;
      const user: User = {
        id: fbUser.uid,
        name,
        email,
        avatar,
        phone: profile?.phone,
        balanceUGX
      };
      this.user$.next(user);

      // listen for realtime profile updates
      this.profileSub = (snap: any) => {
        const p = snap.val();
        if (p && this.user$.value) {
          const updated = { ...this.user$.value, ...p };
          this.user$.next(updated);
        }
      };
      db.ref(`users/${fbUser.uid}`).on('value', this.profileSub);
    });
  }

  ngOnDestroy() {
    this.fbSub?.unsubscribe();
    if (this.profileSub && this.user$.value) {
      db.ref(`users/${this.user$.value.id}`).off('value', this.profileSub);
    }
  }

  async loginWithEmail(email: string, password: string) {
    const fbUser = await this.fb.signIn(email, password);
    // firebase auth change handler will pick up and populate user$
    return fbUser;
  }

  async registerWithEmail(name: string, email: string, password: string, phone?: string) {
    const fbUser = await this.fb.signUp(email, password);
    const uid = fbUser.uid;
    const initialProfile = {
      name,
      email,
      phone: phone || null,
      avatar: `https://ui-avatars.com/api/?name=${encodeURIComponent(name)}&background=2b2f49&color=fff`,
      balanceUGX: 0
    };
    await this.fb.setUserProfile(uid, initialProfile);
    return fbUser;
  }

  async logout() {
    await this.fb.signOut();
    this.user$.next(null);
  }

  async resetPassword(email: string) {
    await this.fb.sendPasswordResetEmail(email);
  }

  get currentUser() {
    return this.user$.getValue();
  }

  // Try to infer region from navigator.language (e.g., en-GB) or fallback to 'US'
  private detectRegion(): string {
    try {
      const lang = (navigator.language || (navigator as any).userLanguage || 'en-US') as string;
      const parts = lang.split('-');
      if (parts.length > 1) return parts[1].toUpperCase();
      // fallback: try to use timezone mapping - crude
      const tz = Intl.DateTimeFormat().resolvedOptions().timeZone || '';
      if (tz.includes('/')) {
        const country = tz.split('/')[0];
        return country.slice(0, 2).toUpperCase();
      }
    } catch (e) {}
    return 'US';
  }

  private currencyForRegion(region: string): string {
    const map: { [k: string]: string } = {
      US: 'USD', GB: 'GBP', UK: 'GBP', TR: 'TRY', FR: 'EUR', DE: 'EUR', IT: 'EUR', ES: 'EUR', PT: 'EUR', AU: 'AUD', CA: 'CAD', NG: 'NGN', ZA: 'ZAR', IN: 'INR'
    };
    return map[region] || 'USD';
  }

  private rateForCurrency(currency: string): number {
    // Mock rates relative to USD
    const rates: { [k: string]: number } = { USD: 1, GBP: 0.79, EUR: 0.92, TRY: 36.5, AUD: 1.6, CAD: 1.35, NGN: 1500, ZAR: 18.5, INR: 82 };
    return rates[currency] || 1;
  }
}
