import { Component, OnInit, OnDestroy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Match, Odds, BetSelection } from '../../models/betting.model';
import { BetSlipService } from '../../services/bet-slip.service';
import { MatchService } from '../../services/match.service';

@Component({
  selector: 'app-main-content',
  standalone: true,
  imports: [CommonModule, FormsModule],
  template: `
    <main class="main-content">
      <div class="content-header">
        <div class="sports-filter">
          <button 
            class="filter-btn" 
            *ngFor="let sport of sportFilters"
            [class.active]="sport.active"
            (click)="toggleSport(sport)"
          >
            <span class="icon"><img [src]="sport.icon" [alt]="sport.name"></span>
          </button>
        </div>
      </div>

      <!-- Player Carousel Section -->
      <div class="carousel-section">
        <h3 class="carousel-title">⭐ Featured Players</h3>
        <div class="carousel-container">
          <button class="carousel-btn prev-btn" (click)="carouselPrev()">‹</button>
          <div class="carousel-wrapper">
            <div class="carousel-items" [style.transform]="'translateX(' + carouselOffset + 'px)'">
              <div class="player-card" *ngFor="let player of players">
                <div class="player-image">
                  <img [src]="player.image" [alt]="player.name">
                </div>
                <div class="player-info">
                  <h4>{{ player.name }}</h4>
                  <p class="team">{{ player.team }}</p>
                </div>
              </div>
            </div>
          </div>
          <button class="carousel-btn next-btn" (click)="carouselNext()">›</button>
        </div>
      </div>

      <!-- Popular Leagues Section -->
      <div class="popular-leagues-section">
        <h3 class="section-title">🏆 Popular Leagues</h3>
        <div class="leagues-grid">
          <div class="league-card" *ngFor="let league of popularLeagues">
            <img [src]="league.image" [alt]="league.name" class="league-image">
            <div class="league-overlay">
              <h4>{{ league.name }}</h4>
              <p>{{ league.matches }} Matches</p>
            </div>
          </div>
        </div>
      </div>

      <div class="matches-container">
        <!-- Upcoming Matches Section -->
        <section class="sport-section">
          <div class="section-header">
            <div class="left">
              <span class="flag">🌍</span>
              <h3 class="title">Upcoming Soccer</h3>
            </div>
          </div>

          <div class="matches-list scrollable-list">
            <div class="match" *ngFor="let match of upcomingMatches">
              <div class="match-info">
                <span class="time">{{ match.time }}</span>
                <div class="teams">
                  <span class="team">{{ match.homeTeam }}</span>
                  <span class="dash">-</span>
                  <span class="team">{{ match.awayTeam }}</span>
                </div>
              </div>
              <div class="odds-row">
                <button 
                  class="odds-btn" 
                  *ngFor="let odd of match.odds"
                  [class.selected]="isSelected(match, odd)"
                  (click)="toggleOdd(match, odd)"
                >
                  {{ odd.value }}
                </button>
              </div>
            </div>
          </div>
        </section>

        <!-- Premier League Section -->
        <section class="sport-section" *ngIf="premierLeagueMatches.length">
          <div class="section-header">
            <div class="left">
              <span class="flag">🇬🇧</span>
              <h3 class="title">Premier League</h3>
            </div>
          </div>

          <div class="matches-list scrollable-list">
            <div class="match" *ngFor="let match of premierLeagueMatches">
              <div class="match-info">
                <span class="time">{{ match.time }}</span>
                <div class="teams">
                  <span class="team">{{ match.homeTeam }}</span>
                  <span class="dash">-</span>
                  <span class="team">{{ match.awayTeam }}</span>
                </div>
              </div>
              <div class="odds-row">
                <button 
                  class="odds-btn" 
                  *ngFor="let odd of match.odds"
                  [class.selected]="isSelected(match, odd)"
                  (click)="toggleOdd(match, odd)"
                >
                  {{ odd.value }}
                </button>
              </div>
            </div>
          </div>
        </section>
      </div>
    </main>
  `,
  styles: [`
    :host {
      display: flex;
      flex-direction: column;
      min-height: 0;
      --primary: #c024bc;
      --darker: #020617;
      --dark: #0f172a;
      --text: #e2e8f0;
      --text-muted: #94a3b8;
      --border: #334155;
      --bg-light: #1a1f36;
      --bg-hover: #1e293b;
    }

    .main-content {
      flex: 1;
      min-height: 0;
      overflow-y: auto;
      overflow-x: hidden;
      background: var(--darker);

      &::-webkit-scrollbar {
        width: 8px;
      }

      &::-webkit-scrollbar-thumb {
        background: var(--border);
        border-radius: 4px;
      }
    }

    .content-header {
      padding: 0.75rem;
      border-bottom: 1px solid var(--border);
      position: sticky;
      top: 0;
      background: var(--darker);
      z-index: 10;
    }

    .sports-filter {
      display: flex;
      gap: 0.5rem;
      overflow-x: auto;
      scrollbar-width: none;

      &::-webkit-scrollbar {
        display: none;
      }
    }

    .filter-btn {
      width: 32px;
      height: 32px;
      min-width: 32px;
      display: flex;
      align-items: center;
      justify-content: center;
      background: var(--bg-light);
      border: 1px solid var(--border);
      border-radius: 4px;
      color: var(--text);
      cursor: pointer;
      transition: all 0.2s;
      font-size: 16px;

      &:hover,
      &.active {
        background: var(--primary);
        border-color: var(--primary);
        color: white;
      }
    }

    .icon img {
      width: 20px;
      height: 20px;
      object-fit: contain;
    }

    .carousel-section {
      padding: 0.65rem 0.75rem;
      background: linear-gradient(135deg, rgba(192, 36, 188, 0.08) 0%, rgba(15, 23, 42, 0.3) 100%);
      border-bottom: 1px solid var(--primary);
    }

    .carousel-title {
      font-size: 13px;
      font-weight: 600;
      color: var(--text);
      margin: 0 0 0.65rem 0;
      text-transform: uppercase;
      letter-spacing: 0.5px;
    }

    .carousel-container {
      display: flex;
      align-items: center;
      gap: 0.5rem;
      position: relative;
    }

    .carousel-btn {
      width: 28px;
      height: 28px;
      min-width: 28px;
      display: flex;
      align-items: center;
      justify-content: center;
      background: var(--primary);
      border: none;
      border-radius: 50%;
      color: white;
      font-size: 18px;
      cursor: pointer;
      transition: all 0.3s;
      flex-shrink: 0;
      z-index: 10;

      &:hover {
        background: #d63bc3;
        transform: scale(1.08);
      }

      &:active {
        transform: scale(0.95);
      }
    }

    .carousel-wrapper {
      flex: 1;
      overflow: hidden;
      border-radius: 6px;
    }

    .carousel-items {
      display: flex;
      gap: 0.65rem;
      transition: transform 0.4s ease-out;
    }

    .player-card {
      flex: 0 0 140px;
      min-width: 140px;
      height: 160px;
      background: linear-gradient(135deg, #1e293b 0%, #0f172a 100%);
      border: 1px solid var(--primary);
      border-radius: 8px;
      overflow: hidden;
      cursor: pointer;
      transition: all 0.3s;
      position: relative;

      &:hover {
        transform: translateY(-4px);
        border-color: #d63bc3;
        box-shadow: 0 6px 16px rgba(192, 36, 188, 0.25);

        .player-image {
          transform: scale(1.05);
        }

        .player-info {
          background: rgba(192, 36, 188, 0.85);
        }
      }
    }

    .player-image {
      width: 100%;
      height: 65%;
      overflow: hidden;
      background: var(--bg-light);

      img {
        width: 100%;
        height: 100%;
        object-fit: cover;
        transition: transform 0.4s;
      }
    }

    .player-info {
      height: 35%;
      padding: 0.4rem;
      background: rgba(0, 0, 0, 0.5);
      transition: background 0.3s;
      display: flex;
      flex-direction: column;
      justify-content: center;

      h4 {
        font-size: 11px;
        font-weight: 600;
        color: white;
        margin: 0;
        white-space: nowrap;
        overflow: hidden;
        text-overflow: ellipsis;
      }

      p {
        font-size: 9px;
        color: rgba(255, 255, 255, 0.8);
        margin: 0.2rem 0 0 0;
        white-space: nowrap;
        overflow: hidden;
        text-overflow: ellipsis;

        &.team {
          color: var(--primary);
          font-weight: 500;
          font-size: 8px;
        }
      }
    }

    .popular-leagues-section {
      padding: 0.85rem 0.75rem;
      background: linear-gradient(135deg, rgba(255, 165, 0, 0.08) 0%, rgba(15, 23, 42, 0.3) 100%);
      border-bottom: 1px solid #ff8c00;
      margin-bottom: 0.5rem;
    }

    .section-title {
      font-size: 13px;
      font-weight: 600;
      color: var(--text);
      margin: 0 0 0.65rem 0;
      text-transform: uppercase;
      letter-spacing: 0.5px;
    }

    .leagues-grid {
      display: grid;
      grid-template-columns: repeat(auto-fill, minmax(110px, 1fr));
      gap: 0.6rem;
    }

    .league-card {
      position: relative;
      height: 120px;
      border-radius: 8px;
      overflow: hidden;
      cursor: pointer;
      transition: all 0.3s;
      border: 1px solid #ff8c00;

      &:hover {
        transform: translateY(-4px);
        box-shadow: 0 6px 16px rgba(255, 140, 0, 0.3);
        border-color: #ffa500;

        .league-overlay {
          background: rgba(255, 140, 0, 0.85);
        }
      }
    }

    .league-image {
      width: 100%;
      height: 100%;
      object-fit: cover;
      transition: transform 0.3s;
    }

    .league-card:hover .league-image {
      transform: scale(1.05);
    }

    .league-overlay {
      position: absolute;
      bottom: 0;
      left: 0;
      right: 0;
      background: rgba(0, 0, 0, 0.6);
      padding: 0.4rem;
      transition: background 0.3s;
      display: flex;
      flex-direction: column;
      justify-content: flex-end;
      height: 100%;

      h4 {
        font-size: 11px;
        font-weight: 600;
        color: white;
        margin: 0;
        white-space: nowrap;
        overflow: hidden;
        text-overflow: ellipsis;
      }

      p {
        font-size: 9px;
        color: rgba(255, 255, 255, 0.8);
        margin: 0.2rem 0 0 0;
      }
    }

    .matches-container {
      padding: 0.75rem;
    }

    .sport-section {
      margin-bottom: 1rem;
      background: var(--bg-light);
      border-radius: 4px;
      overflow: hidden;
    }

    .section-header {
      display: flex;
      justify-content: space-between;
      align-items: center;
      padding: 0.5rem;
      background: var(--dark);
      border-bottom: 1px solid var(--border);
      font-size: 11px;

      .left {
        display: flex;
        align-items: center;
        gap: 0.4rem;
        flex: 1;
        min-width: 0;
      }

      .flag {
        font-size: 14px;
      }

      .title {
        font-size: 12px;
        font-weight: 500;
        color: var(--text);
        white-space: nowrap;
        overflow: hidden;
        text-overflow: ellipsis;
      }
    }

    .matches-list {
      padding: 0.25rem;
      display: flex;
      flex-direction: column;
    }

    .match {
      display: flex;
      align-items: center;
      padding: 0.4rem;
      gap: 0.5rem;
      border-bottom: 1px solid var(--border);
      font-size: 11px;
      transition: background 0.2s;

      &:hover {
        background: var(--bg-hover);
      }

      &:last-child {
        border-bottom: none;
      }
    }

    .match-info {
      min-width: 140px;
      flex-shrink: 0;
    }

    .time {
      display: block;
      color: var(--text-muted);
      font-size: 10px;
      margin-bottom: 0.2rem;
    }

    .teams {
      display: flex;
      align-items: center;
      gap: 0.25rem;
      font-size: 11px;
    }

    .team {
      flex: 1;
      min-width: 0;
      white-space: nowrap;
      overflow: hidden;
      text-overflow: ellipsis;
    }

    .dash {
      color: var(--text-muted);
      flex-shrink: 0;
    }

    .odds-row {
      display: flex;
      gap: 0.3rem;
      flex: 1;
      justify-content: flex-end;
      flex-wrap: wrap;
    }

    .odds-btn {
      padding: 0.3rem 0.4rem;
      min-width: 40px;
      background: var(--dark);
      border: 1px solid var(--border);
      color: var(--text);
      border-radius: 2px;
      cursor: pointer;
      font-size: 10px;
      font-weight: 500;
      transition: all 0.2s;

      &:hover {
        border-color: var(--primary);
        color: var(--primary);
      }

      &.selected {
        background: var(--primary);
        color: white;
        border-color: var(--primary);
      }
    }
  `]
})
export class MainContentComponent implements OnInit, OnDestroy {
  sportFilters = [
    { name: 'Soccer', icon: 'http://www.clker.com/cliparts/U/Z/a/2/e/M/purple-soccer-ball.svg', active: true },
    { name: 'Basketball', icon: 'http://www.clker.com/cliparts/3/V/g/m/8/w/basketball.svg', active: false },
    { name: 'Tennis', icon: 'http://www.clker.com/cliparts/6/1/7/e/1236268147948098087Chrisdesign_tennis_ball_simple.svg', active: false },
    { name: 'Hockey', icon: 'http://www.clker.com/cliparts/f/U/q/2/G/A/hockey-stick-ball.svg', active: false },
    { name: 'Volleyball', icon: 'http://www.clker.com/cliparts/4/9/2/4/11949868192101645660volley_ball_angelo_gelmi_01.svg', active: false }
  ];

  upcomingMatches: Match[] = [];
  premierLeagueMatches: Match[] = [];
  
  carouselOffset = 0;
  private carouselInterval: any;
  private maxCarouselCards = 3;
  private autoSlideDelay = 5000;

  players = [
    { id: 1, name: 'Mohamed Salah', team: 'Liverpool FC', image: 'https://images.unsplash.com/photo-1489749798305-4fea3ba63d60?w=300&h=300&fit=crop' },
    { id: 2, name: 'Robert Lewandowski', team: 'Barcelona', image: 'https://images.unsplash.com/photo-1517836357463-d25dfeac3438?w=300&h=300&fit=crop' },
    { id: 3, name: 'Cristiano Ronaldo', team: 'Al Nassr', image: 'https://images.unsplash.com/photo-1579952363873-27f3bade9e55?w=300&h=300&fit=crop' },
    { id: 4, name: 'Kylian Mbappé', team: 'Real Madrid', image: 'https://images.unsplash.com/photo-1531747118685-ca8d56c746fc?w=300&h=300&fit=crop' },
    { id: 5, name: 'Erling Haaland', team: 'Man City', image: 'https://images.unsplash.com/photo-1506521295589-41b039bba837?w=300&h=300&fit=crop' },
    { id: 6, name: 'Vinicius Jr', team: 'Real Madrid', image: 'https://images.unsplash.com/photo-1551958219-acbc608c6c4d?w=300&h=300&fit=crop' }
  ];

  popularLeagues = [
    { id: 1, name: 'Premier League', matches: 10, image: 'https://images.unsplash.com/photo-1517336714731-489689fd1ca8?w=300&h=300&fit=crop' },
    { id: 2, name: 'LaLiga', matches: 10, image: 'https://images.unsplash.com/photo-1517336714731-489689fd1ca8?w=300&h=300&fit=crop' }
  ];

  constructor(private betSlip: BetSlipService, private matchService: MatchService) {}

  ngOnInit() {
    this.loadMatches();
    this.startCarousel();
  }

  loadMatches() {
    this.matchService.getUpcomingSoccer().subscribe(matches => {
      this.upcomingMatches = matches.slice(0, 10);
    });

    this.matchService.getTournamentMatches(663).subscribe(matches => {
      this.premierLeagueMatches = matches;
    });
  }

  toggleSport(sport: any) {
    this.sportFilters.forEach(s => s.active = false);
    sport.active = true;
  }

  carouselPrev() {
    const cardWidth = 146.5;
    if (this.carouselOffset < 0) this.carouselOffset += cardWidth;
  }

  carouselNext() {
    const cardWidth = 146.5;
    const maxOffset = -((this.players.length - this.maxCarouselCards) * cardWidth);
    if (this.carouselOffset > maxOffset) this.carouselOffset -= cardWidth;
    else this.carouselOffset = 0;
  }

  startCarousel() {
    this.carouselInterval = setInterval(() => this.carouselNext(), this.autoSlideDelay);
  }

  ngOnDestroy() {
    if (this.carouselInterval) clearInterval(this.carouselInterval);
  }

  toggleOdd(match: Match, odd: Odds) {
    this.betSlip.toggle({
      matchId: match.id,
      matchDescription: `${match.homeTeam} vs ${match.awayTeam}`,
      oddsType: odd.type,
      oddsValue: odd.value
    });
  }

  isSelected(match: Match, odd: Odds) {
    return this.betSlip.isSelected(match.id, odd.type);
  }
}
