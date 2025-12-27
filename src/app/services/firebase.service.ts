import { Injectable } from '@angular/core';
import firebase from 'firebase/compat/app';
import 'firebase/compat/auth';
import 'firebase/compat/database';
import { BehaviorSubject } from 'rxjs';

// Firebase config provided by user
const firebaseConfig = {
  apiKey: "AIzaSyBTS8ymB6THZZNs4Bka-xx5W8kQ5oUR6NI",
  authDomain: "betting-at-developers-smc.firebaseapp.com",
  databaseURL: "https://betting-at-developers-smc-default-rtdb.firebaseio.com",
  projectId: "betting-at-developers-smc",
  storageBucket: "betting-at-developers-smc.firebasestorage.app",
  messagingSenderId: "1086266960540",
  appId: "1:1086266960540:web:688378cae5d7f170c45b59",
  measurementId: "G-QNQN61GB9V"
};

const app = firebase.initializeApp(firebaseConfig);
const auth = firebase.auth();
const db = firebase.database();

@Injectable({ providedIn: 'root' })
export class FirebaseService {
  private authState$ = new BehaviorSubject<any | null>(null);
  public authChanges = this.authState$.asObservable();

  constructor() {
    auth.onAuthStateChanged((user) => {
      this.authState$.next(user || null);
    });
  }

  async signIn(email: string, password: string) {
    const creds = await auth.signInWithEmailAndPassword(email, password);
    return (creds as any).user;
  }

  async signUp(email: string, password: string) {
    const creds = await auth.createUserWithEmailAndPassword(email, password);
    return (creds as any).user;
  }

  async signOut() {
    await auth.signOut();
  }

  async sendPasswordResetEmail(email: string) {
    await auth.sendPasswordResetEmail(email);
  }

  async getUserProfile(uid: string) {
    const snap = await db.ref(`users/${uid}`).once('value');
    return snap.exists() ? snap.val() : null;
  }

  // create or update user profile in Realtime DB
  async setUserProfile(uid: string, data: any) {
    await db.ref(`users/${uid}`).set(data);
  }

  async updateUserProfile(uid: string, patch: any) {
    await db.ref(`users/${uid}`).update(patch);
  }

  // listen to realtime changes for a user
  onUserProfile(uid: string, cb: (val: any) => void) {
    return db.ref(`users/${uid}`).on('value', snap => cb(snap.val()));
  }

  // Bets & Transactions APIs
  async getUserBets(uid: string) {
    const snap = await db.ref(`users/${uid}/bets`).once('value');
    return snap.exists() ? snap.val() : {};
  }

  listenUserBets(uid: string, cb: (val: any) => void) {
    return db.ref(`users/${uid}/bets`).on('value', snap => cb(snap.val() || {}));
  }

  async addUserBet(uid: string, bet: any) {
    const ref = db.ref(`users/${uid}/bets`).push();
    await ref.set(bet);
    return ref.key;
  }

  async updateUserBet(uid: string, betId: string, patch: any) {
    await db.ref(`users/${uid}/bets/${betId}`).update(patch);
  }

  async cashoutUserBet(uid: string, betId: string, cashoutData: any) {
    // mark bet as cashed out and record transaction
    await db.ref(`users/${uid}/bets/${betId}`).update({ status: 'CASHED_OUT', cashout: cashoutData });
    const txRef = db.ref(`users/${uid}/transactions`).push();
    await txRef.set({
      id: txRef.key,
      type: 'cashout',
      amountUGX: cashoutData.amountUGX,
      date: Date.now(),
      meta: { betId }
    });
    return txRef.key;
  }

  async getTransactions(uid: string) {
    const snap = await db.ref(`users/${uid}/transactions`).orderByChild('date').once('value');
    return snap.exists() ? snap.val() : {};
  }

  listenTransactions(uid: string, cb: (val: any) => void) {
    return db.ref(`users/${uid}/transactions`).on('value', snap => cb(snap.val() || {}));
  }

  async addTransaction(uid: string, tx: any) {
    const txRef = db.ref(`users/${uid}/transactions`).push();
    await txRef.set(Object.assign({ id: txRef.key, date: Date.now() }, tx));
    return txRef.key;
  }

  async depositToUser(uid: string, amountUGX: number) {
    // create transaction and increment user's UGX balance
    const profileSnap = await db.ref(`users/${uid}`).once('value');
    const profile = profileSnap.exists() ? profileSnap.val() : {};
    const newBal = (profile.balanceUGX || 0) + amountUGX;
    await db.ref(`users/${uid}`).update({ balanceUGX: newBal });
    const txRef = db.ref(`users/${uid}/transactions`).push();
    await txRef.set({ id: txRef.key, type: 'deposit', amountUGX, date: Date.now() });
    return { txId: txRef.key, newBal };
  }

  async withdrawFromUser(uid: string, amountUGX: number) {
    // create withdraw transaction and deduct immediately (or mark pending)
    const profileSnap = await db.ref(`users/${uid}`).once('value');
    const profile = profileSnap.exists() ? profileSnap.val() : {};
    const current = (profile.balanceUGX || 0);
    if (amountUGX > current) throw new Error('Insufficient funds');
    const newBal = current - amountUGX;
    await db.ref(`users/${uid}`).update({ balanceUGX: newBal });
    const txRef = db.ref(`users/${uid}/transactions`).push();
    await txRef.set({ id: txRef.key, type: 'withdraw', amountUGX, date: Date.now(), status: 'completed' });
    return { txId: txRef.key, newBal };
  }

  // Auth helper wrappers
  async changePassword(newPassword: string) {
    const user = auth.currentUser;
    if (!user) throw new Error('Not authenticated');
    await user.updatePassword(newPassword);
  }

  async changeEmail(newEmail: string) {
    const user = auth.currentUser;
    if (!user) throw new Error('Not authenticated');
    await user.updateEmail(newEmail);
  }

  async deleteAccount() {
    const user = auth.currentUser;
    if (!user) throw new Error('Not authenticated');
    const uid = user.uid;
    await db.ref(`users/${uid}`).remove();
    await user.delete();
  }
}
