import { Injectable } from '@angular/core';
import { BehaviorSubject } from 'rxjs';
import { BetSelection } from '../models/betting.model';

@Injectable({ providedIn: 'root' })
export class BetSlipService {
  private selections$ = new BehaviorSubject<BetSelection[]>([]);
  public selections = this.selections$.asObservable();

  getSelected(): BetSelection[] {
    return this.selections$.getValue();
  }

  add(b: BetSelection) {
    const cur = this.getSelected();
    // enforce only one selection per match: remove other selections for same matchId
    const filtered = cur.filter(s => s.matchId !== b.matchId);
    // add new selection
    this.selections$.next([...filtered, b]);
  }

  remove(matchId: string, oddsType: string) {
    const cur = this.getSelected();
    const next = cur.filter(s => !(s.matchId === matchId && s.oddsType === oddsType));
    this.selections$.next(next);
  }

  toggle(b: BetSelection) {
    const cur = this.getSelected();
    const found = cur.find(s => s.matchId === b.matchId && s.oddsType === b.oddsType);
    if (found) {
      this.remove(b.matchId, b.oddsType);
    } else {
      // remove any existing selection for this match, then add
      const withoutMatch = cur.filter(s => s.matchId !== b.matchId);
      this.selections$.next([...withoutMatch, b]);
    }
  }

  isSelected(matchId: string, oddsType: string) {
    return !!this.getSelected().find(s => s.matchId === matchId && s.oddsType === oddsType);
  }

  clearSelections() {
    this.selections$.next([]);
  }
}
