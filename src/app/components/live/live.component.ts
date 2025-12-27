import { Component, OnInit, OnDestroy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { BetSelection } from '../../models/betting.model';
import { BetSlipService } from '../../services/bet-slip.service';
import { MatchService } from '../../services/match.service';

@Component({
  selector: 'app-live',
  standalone: true,
  imports: [CommonModule],
  template: `
    <main class="live-page">
      <div class="content-header">
        <div>
          <h2 class="page-title">LIVE</h2>
          <p class="page-sub">Live matches — in-play only</p>
        </div>
      </div>

      <div class="carousel-section">
        <div class="carousel-container">
          <div class="carousel-wrapper">
            <div class="carousel-items" [style.transform]="'translateX(' + offset + 'px)'">
              <div class="player-card" *ngFor="let p of players">
                <div class="player-image"><img [src]="p.image" [alt]="p.name"></div>
                <div class="player-info"><h4>{{p.name}}</h4><p class="team">{{p.team}}</p></div>
              </div>
            </div>
          </div>
        </div>
      </div>

      <section class="matches-list scrollable-list">
        <div class="match" *ngFor="let m of liveMatches">
          <div class="match-info">
            <span class="time">{{ m.time }}</span>
            <div class="teams"><span class="team">{{ m.homeTeam }}</span><span class="dash">-</span><span class="team">{{ m.awayTeam }}</span></div>
          </div>
          <div class="odds-row">
            <button 
              class="odds-btn" 
              *ngFor="let o of m.odds"
              [class.selected]="isSelected(m.id, o.type)"
              (click)="toggleOdd(m, o)">
              {{ o.value }}
            </button>
          </div>
        </div>
      </section>
    </main>
  `,
  styles: [`
    :host { display:block; min-height:0; --primary: #c024bc; --darker: #020617; --dark: #0f172a; --text: #e2e8f0; --text-muted: #94a3b8; --border: #334155; --bg-light: #1a1f36; --bg-hover: #1e293b; }
    .live-page { display:flex; flex-direction:column; gap:0.6rem; padding:0.6rem; background: linear-gradient(180deg,#0b1220,#07101a); color:var(--text); min-height:0 }

    .content-header { padding:0.3rem 0.25rem }
    .page-title { margin:0; font-size:14px; letter-spacing:1px }
    .page-sub { margin:0; color:var(--text-muted); font-size:11px }

    .carousel-section { padding:0; }
    .carousel-container { display:flex; align-items:center }
    .carousel-wrapper { overflow:hidden; width:100%; }
    .carousel-items { display:flex; gap:0.75rem; transition:transform 0.45s ease }
    .player-card { flex:0 0 180px; min-width:180px; background:var(--bg-light); border-radius:10px; border:1px solid var(--border); overflow:hidden }
    .player-image img { width:100%; height:120px; object-fit:cover }
    .player-info { padding:0.6rem }
    .player-info h4 { margin:0; font-size:13px; color:var(--text) }
    .player-info .team { margin:0; font-size:11px; color:var(--text-muted) }

    .matches-list { display:flex; flex-direction:column; gap:0; padding:0; flex:1; overflow-y:auto; min-height:0 }
    .match { display:flex; align-items:center; gap:0.6rem; padding:0.45rem 0.5rem; background:transparent; border-bottom:1px solid var(--border) }
    .match:hover { background: var(--bg-hover) }
    .match:last-child { border-bottom: none }
    .match-info { min-width:150px; flex-shrink:0 }
    .time { display:block; color:var(--text-muted); font-size:11px; margin-bottom:0.12rem }
    .teams { display:flex; gap:0.3rem; font-size:12px; font-weight:600; color:var(--text) }
    .team { white-space:nowrap; overflow:hidden; text-overflow:ellipsis }
    .dash { color:var(--text-muted) }

    .odds-row { display:flex; gap:0.35rem; flex:1; justify-content:flex-end; flex-wrap:nowrap }
    .odds-btn { padding:0.28rem 0.45rem; min-width:44px; background:var(--dark); border:1px solid var(--border); color:var(--text); border-radius:2px; cursor:pointer; font-size:10px; font-weight:500; transition: all 0.2s }
    .odds-btn:hover { border-color: var(--primary); color: var(--primary) }
    .odds-btn.selected { background: var(--primary); color: white; border-color: var(--primary) }

    @media (max-width: 1024px) {
      .player-card { flex:0 0 95px; min-width:95px }
      .player-image img { height:60px }
      .match-info { min-width:120px }
    }

    @media (max-width: 640px) {
      .player-card { flex:0 0 85px; min-width:85px }
      .player-image img { height:50px }
      .matches-list { gap:0.3rem }
      .odds-btn { min-width:38px; padding:0.22rem 0.35rem }
      .match { flex-direction:column; align-items:flex-start }
      .odds-row { justify-content:flex-start }
    }
  `]
})
export class LiveComponent implements OnInit, OnDestroy {
  offset = 0;
  private interval: any;
  players = [
    { id:1, name: 'Mohamed Salah', team: 'Liverpool FC', image: 'https://images.unsplash.com/photo-1489749798305-4fea3ba63d60?w=300&h=300&fit=crop' },
    { id:2, name: 'Kylian Mbappé', team: 'PSG', image: 'https://images.unsplash.com/photo-1531747118685-ca8d56c746fc?w=300&h=300&fit=crop' },
    { id:3, name: 'Erling Haaland', team: 'Man City', image: 'https://images.unsplash.com/photo-1506521295589-41b039bba837?w=300&h=300&fit=crop' },
    { id:4, name: 'Vinicius Jr', team: 'Real Madrid', image: 'https://images.unsplash.com/photo-1551958219-acbc608c6c4d?w=300&h=300&fit=crop' }
  ];

  liveMatches: any[] = [];

  constructor(private betSlip: BetSlipService, private matchService: MatchService) {}

  ngOnInit() {
    this.loadLiveMatches();
    this.interval = setInterval(() => this.slideNext(), 4200);
  }

  loadLiveMatches() {
    this.matchService.getLiveSoccer().subscribe(matches => {
      this.liveMatches = matches;
    });
  }

  slideNext() {
    const w = 116; 
    const visible = 3;
    const maxOffset = -((this.players.length - visible) * w);
    if (this.offset > maxOffset) this.offset -= w;
    else this.offset = 0;
  }

  ngOnDestroy() {
    if (this.interval) clearInterval(this.interval);
  }

  toggleOdd(m: any, odd: any) {
    const sel: BetSelection = {
      matchId: m.id,
      matchDescription: `${m.homeTeam} vs ${m.awayTeam}`,
      oddsType: odd.type,
      oddsValue: odd.value
    };
    this.betSlip.toggle(sel);
  }

  isSelected(matchId: string, type: string) {
    return this.betSlip.isSelected(matchId, type);
  }
}
