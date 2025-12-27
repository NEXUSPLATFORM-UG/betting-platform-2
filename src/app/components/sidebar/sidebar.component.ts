import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { RouterModule } from '@angular/router';
import { Sport, League } from '../../models/betting.model';

@Component({
  selector: 'app-sidebar',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterModule],
  template: `
    <aside class="sidebar">
      <div class="sidebar-header">
        <input type="text" class="search-input" placeholder="Search..." [(ngModel)]="searchTerm">
      </div>

      <div class="section">
        <h3 class="section-title">Quick Access</h3>
        <button class="quick-link" *ngFor="let link of quickLinks" [class.active]="link.active" [routerLink]="link.route">
          {{ link.name }}
        </button>
      </div>

      <div class="section">
        <h3 class="section-title">Top Leagues</h3>
        <button class="league-item" *ngFor="let league of topLeagues">
          <span class="icon">📌</span>
          <span class="name">{{ league.name }}</span>
          <span class="chevron">›</span>
        </button>
      </div>

      <div class="section">
        <h3 class="section-title">Popular Sports</h3>
        <button 
          class="sport-item" 
          *ngFor="let sport of popularSports"
          [class.active]="sport.isActive"
          (click)="toggleSport(sport.id)"
        >
          <span class="icon">{{ sport.icon }}</span>
          <span class="name">{{ sport.name }}</span>
          <span class="count">1038</span>
        </button>
      </div>

      <div class="section" *ngIf="expandedSportLeagues.length > 0">
        <div *ngFor="let league of expandedSportLeagues" class="league-sub">
          <span class="icon">⚽</span>
          <span class="name">{{ league.name }}</span>
        </div>
      </div>

      <div class="section">
        <h3 class="section-title">All Sports</h3>
        <button 
          class="sport-item" 
          *ngFor="let sport of allSports"
          [class.active]="sport.isActive"
          (click)="toggleSport(sport.id)"
        >
          <span class="icon">{{ sport.icon }}</span>
          <span class="name">{{ sport.name }}</span>
          <span class="count">{{ Math.floor(Math.random() * 500) + 100 }}</span>
        </button>
      </div>
    </aside>
  `,
  styles: [`
    :host {
      --primary: #c024bc;
      --darker: #020617;
      --dark: #0f172a;
      --text: #e2e8f0;
      --text-muted: #94a3b8;
      --border: #334155;
      --bg-light: #1a1f36;
      --bg-hover: #1e293b;
    }

    .sidebar {
      width: 220px;
      background: var(--dark);
      border-right: 1px solid var(--border);
      overflow-y: auto;
      overflow-x: hidden;
      height: 100%;

      &::-webkit-scrollbar {
        width: 6px;
      }

      &::-webkit-scrollbar-thumb {
        background: var(--border);
        border-radius: 3px;
      }
    }

    .sidebar-header {
      padding: 0.75rem;
      border-bottom: 1px solid var(--border);
    }

    .search-input {
      width: 100%;
      padding: 0.5rem;
      background: var(--bg-light);
      border: 1px solid var(--border);
      border-radius: 4px;
      color: var(--text);
      font-size: 12px;

      &::placeholder {
        color: var(--text-muted);
      }

      &:focus {
        outline: none;
        border-color: var(--primary);
      }
    }

    .section {
      padding: 0.75rem;
      border-bottom: 1px solid var(--border);

      &:last-child {
        border-bottom: none;
      }
    }

    .section-title {
      font-size: 11px;
      font-weight: 600;
      color: var(--text-muted);
      text-transform: uppercase;
      letter-spacing: 0.5px;
      margin-bottom: 0.5rem;
      padding: 0 0.25rem;
    }

    .quick-link,
    .league-item,
    .sport-item {
      width: 100%;
      padding: 0.4rem 0.5rem;
      background: none;
      border: none;
      color: var(--text);
      font-size: 12px;
      text-align: left;
      cursor: pointer;
      border-radius: 3px;
      transition: all 0.2s;
      display: flex;
      align-items: center;
      gap: 0.4rem;
      margin-bottom: 0.25rem;

      &:hover {
        background: var(--bg-hover);
        color: var(--primary);
      }

      &.active {
        background: rgba(192, 36, 188, 0.2);
        color: var(--primary);
      }
    }

    .icon {
      font-size: 14px;
      flex-shrink: 0;
    }

    .name {
      flex: 1;
      text-align: left;
      white-space: nowrap;
      overflow: hidden;
      text-overflow: ellipsis;
    }

    .count {
      font-size: 11px;
      color: var(--text-muted);
      flex-shrink: 0;
    }

    .chevron {
      font-size: 11px;
      color: var(--text-muted);
      flex-shrink: 0;
    }

    .league-sub {
      padding: 0.4rem 0.5rem;
      display: flex;
      align-items: center;
      gap: 0.4rem;
      font-size: 12px;
      color: var(--text);
      margin-bottom: 0.25rem;

      .icon {
        font-size: 12px;
      }

      .name {
        flex: 1;
      }
    }

    @media (max-width: 1024px) {
      .sidebar {
        width: 180px;
      }

      .section-title {
        font-size: 10px;
      }

      .quick-link,
      .league-item,
      .sport-item {
        font-size: 11px;
        padding: 0.35rem 0.4rem;
      }
    }

    @media (max-width: 768px) {
      .sidebar {
        width: 150px;
      }
    }

    @media (max-width: 640px) {
      .sidebar {
        width: 120px;
        font-size: 11px;
      }

      .section-title {
        font-size: 9px;
      }

      .quick-link,
      .league-item,
      .sport-item {
        font-size: 10px;
        padding: 0.3rem 0.3rem;
      }

      .count {
        display: none;
      }
    }
  `]
})
export class SidebarComponent implements OnInit {
  searchTerm = '';
  Math = Math;

  quickLinks = [
    { name: 'Highlights', active: true, route: '/' },
    { name: 'In Play', active: false, route: '/live' },
    { name: 'Upcoming', active: false, route: '/' }
  ];

  topLeagues = [
    { name: 'Premier League', icon: '🏴󠁧󠁢󠁥󠁮󠁧󠁿' },
    { name: 'La Liga', icon: '🇪🇸' },
    { name: 'Serie A', icon: '🇮🇹' },
    { name: 'Bundesliga', icon: '🇩🇪' },
    { name: 'Ligue 1', icon: '🇫🇷' }
  ];

  popularSports: Sport[] = [
    { id: 'soccer', name: 'Soccer', icon: '⚽', isActive: false },
    { id: 'basketball', name: 'Basketball', icon: '🏀', isActive: false },
    { id: 'tennis', name: 'Tennis', icon: '🎾', isActive: false },
    { id: 'hockey', name: 'Ice Hockey', icon: '🏒', isActive: false },
    { id: 'volleyball', name: 'Volleyball', icon: '🏐', isActive: false },
    { id: 'handball', name: 'Handball', icon: '🤾', isActive: false },
    { id: 'esports', name: 'Esports', icon: '🎮', isActive: false },
    { id: 'darts', name: 'Darts', icon: '🎯', isActive: false },
    { id: 'badminton', name: 'Badminton', icon: '🏸', isActive: false },
    { id: 'rugby', name: 'Rugby', icon: '🏉', isActive: false },
    { id: 'cricket', name: 'Cricket', icon: '🏏', isActive: false },
    { id: 'baseball', name: 'Baseball', icon: '⚾', isActive: false },
  ];

  allSports: Sport[] = [
    { id: 'football', name: 'American Football', icon: '🏈', isActive: false },
    { id: 'golf', name: 'Golf', icon: '⛳', isActive: false },
    { id: 'ufc', name: 'UFC/MMA', icon: '🥊', isActive: false },
    { id: 'horseracing', name: 'Horse Racing', icon: '🐴', isActive: false },
    { id: 'cycling', name: 'Cycling', icon: '🚴', isActive: false },
    { id: 'snooker', name: 'Snooker', icon: '🎱', isActive: false },
  ];

  expandedSportLeagues: League[] = [];

  ngOnInit() {
  }

  toggleSport(sportId: string) {
    const sport = [...this.popularSports, ...this.allSports].find(s => s.id === sportId);
    if (sport) {
      sport.isActive = !sport.isActive;
      if (sport.isActive) {
        this.expandedSportLeagues = this.getLeaguesForSport(sportId);
      } else {
        this.expandedSportLeagues = [];
      }
    }
  }

  getLeaguesForSport(sportId: string): League[] {
    const leagues: { [key: string]: League[] } = {
      'soccer': [
        { id: 'pl', name: 'Premier League', sportId: 'soccer' },
        { id: 'laliga', name: 'La Liga', sportId: 'soccer' },
        { id: 'seriea', name: 'Serie A', sportId: 'soccer' },
        { id: 'bundesliga', name: 'Bundesliga', sportId: 'soccer' }
      ],
      'basketball': [
        { id: 'nba', name: 'NBA', sportId: 'basketball' },
        { id: 'euroleague', name: 'EuroLeague', sportId: 'basketball' }
      ],
      'tennis': [
        { id: 'atp', name: 'ATP', sportId: 'tennis' },
        { id: 'wta', name: 'WTA', sportId: 'tennis' }
      ]
    };
    return leagues[sportId] || [];
  }
}
