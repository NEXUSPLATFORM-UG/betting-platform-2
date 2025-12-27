import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, forkJoin, map, of } from 'rxjs';
import { Match, Odds } from '../models/betting.model';

@Injectable({
  providedIn: 'root'
})
export class MatchService {
  private baseUrl = 'https://betmaster.com/api/feed/sr/matches';

  constructor(private http: HttpClient) {}

  getUpcomingSoccer(): Observable<Match[]> {
    const url = `${this.baseUrl}/sport/upcoming?sport_id=sr:sport:1&markets_set=main_extended&market=other&start_time_from=${Date.now()}&start_time_to=${Date.now() + 86400000}`;
    return this.http.get<any>(url).pipe(map(res => this.transformMatches(res.matches || [])));
  }

  getLiveSoccer(): Observable<Match[]> {
    const url = `${this.baseUrl}/sport/live?sport_id=sr:sport:1&markets_set=main_extended&market=other`;
    return this.http.get<any>(url).pipe(map(res => this.transformMatches(res.matches || [])));
  }

  getTournamentMatches(tournamentId: number): Observable<Match[]> {
    const url = `${this.baseUrl}/sport/in-tournament?markets_set=main_extended&tournament_id=${tournamentId}&market=other`;
    return this.http.get<any>(url).pipe(map(res => this.transformMatches(res.matches || [])));
  }

  getOtherSportsUpcoming(sportId: number): Observable<Match[]> {
    const url = `${this.baseUrl}/sport/upcoming?sport_id=sr:sport:${sportId}&markets_set=main_extended&market=other&start_time_from=${Date.now()}&start_time_to=${Date.now() + 86400000}`;
    return this.http.get<any>(url).pipe(map(res => this.transformMatches(res.matches || [])));
  }

  getMatchDetails(matchId: number): Observable<any> {
    const url = `${this.baseUrl}/${matchId}`;
    return this.http.get<any>(url);
  }

  getSportCounters(): Observable<any> {
    const url = `${this.baseUrl}/counters?market=other`;
    return this.http.get<any>(url);
  }

  private transformMatches(rawMatches: any[]): Match[] {
    return rawMatches.map(m => {
      const info = m.info_static;
      const oddsData = m.odds?.sr1?.['1'] || m.odds?.sr1?.['3'] || {};
      const mainMarket = oddsData['1']?.sp?.['_']?.out || {};
      
      const odds: Odds[] = [
        { type: '1', value: parseFloat(mainMarket['1']?.o || '0') },
        { type: 'X', value: parseFloat(mainMarket['3']?.o || '0') },
        { type: '2', value: parseFloat(mainMarket['2']?.o || '0') }
      ];

      return {
        id: m.id.toString(),
        sportId: info.sport.id,
        leagueId: info.tournament.id.toString(),
        homeTeam: info.competitor_home.name.en,
        awayTeam: info.competitor_away.name.en,
        time: new Date(info.start_time).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        date: new Date(info.start_time).toLocaleDateString(),
        odds: odds.filter(o => o.value > 0),
        status: m.info_dynamic.event_status === 1 ? 'live' : 'upcoming'
      };
    });
  }
}
