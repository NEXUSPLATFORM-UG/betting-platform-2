export interface Sport {
  id: string;
  name: string;
  icon: string;
  isActive?: boolean;
}

export interface User {
  id: string;
  name: string;
  email: string;
  phone?: string;
  avatar?: string;
  balanceUSD: number;
  currency?: string;
  balanceLocal?: number;
}

export interface League {
  id: string;
  name: string;
  sportId: string;
  country?: string;
  isExpanded?: boolean;
}

export interface Match {
  id: string;
  sportId: string;
  leagueId: string;
  homeTeam: string;
  awayTeam: string;
  time: string;
  date: string;
  odds: Odds[];
  score?: string;
  status: 'live' | 'upcoming' | 'finished';
}

export interface Odds {
  type: string; // 1, X, 2, etc
  value: number;
  isHighlight?: boolean;
}

export interface BetSelection {
  matchId: string;
  matchDescription: string;
  oddsType: string;
  oddsValue: number;
  stake?: number;
}

export interface Bet {
  id: string;
  selections: BetSelection[];
  totalOdds: number;
  stake: number;
  potentialWin: number;
  status: 'pending' | 'won' | 'lost';
}
