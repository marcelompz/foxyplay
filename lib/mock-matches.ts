import { SportMatch } from './use-matches';

export function getHardcodedMatches(): SportMatch[] {
  const now = new Date();

  const yyyy = now.getUTCFullYear();
  const mm = String(now.getUTCMonth() + 1).padStart(2, '0');
  const dd = String(now.getUTCDate()).padStart(2, '0');
  const todayStr = `${yyyy}-${mm}-${dd}`;

  const tomorrow = new Date(now.getTime() + 24 * 60 * 60 * 1000);
  const tomYyyy = tomorrow.getUTCFullYear();
  const tomMm = String(tomorrow.getUTCMonth() + 1).padStart(2, '0');
  const tomDd = String(tomorrow.getUTCDate()).padStart(2, '0');
  const tomorrowStr = `${tomYyyy}-${tomMm}-${tomDd}`;

  const buildDate = (dateStr: string, hour: number, minute: number) => {
    const d = new Date(`${dateStr}T${String(hour).padStart(2, '0')}:${String(minute).padStart(2, '0')}:00.000Z`);
    return {
      iso: d.toISOString(),
      timestamp: Math.floor(d.getTime() / 1000)
    };
  };

  const live1Kickoff = new Date(now.getTime() - 67 * 60 * 1000);
  const live2Kickoff = new Date(now.getTime() - 36 * 60 * 1000);

  const m1Date = {
    iso: live1Kickoff.toISOString(),
    timestamp: Math.floor(live1Kickoff.getTime() / 1000)
  };

  const m2Date = {
    iso: live2Kickoff.toISOString(),
    timestamp: Math.floor(live2Kickoff.getTime() / 1000)
  };

  const today1 = buildDate(todayStr, 18, 30);
  const today2 = buildDate(todayStr, 20, 45);
  const today3 = buildDate(todayStr, 21, 0);
  const today4 = buildDate(todayStr, 20, 45);

  const tom1 = buildDate(tomorrowStr, 18, 0);
  const tom2 = buildDate(tomorrowStr, 18, 30);
  const tom3 = buildDate(tomorrowStr, 20, 45);
  const tom4 = buildDate(tomorrowStr, 21, 0);

  return [
    // 1. LIVE: Inter vs Juventus (Serie A)
    {
      fixture_id: 1001,
      fixture: {
        id: 1001,
        date: m1Date.iso,
        status: { long: 'Second Half', short: '2H', elapsed: 67 },
        timestamp: m1Date.timestamp
      },
      league: {
        id: 135,
        name: 'Serie A',
        country: 'Italy',
        logo: 'https://media.api-sports.io/football/leagues/135.png',
        flag: 'https://media.api-sports.io/flags/it.svg',
        round: 'Giornata 29'
      },
      teams: {
        home: { name: 'Inter', logo: 'https://media.api-sports.io/football/teams/505.png' },
        away: { name: 'Juventus', logo: 'https://media.api-sports.io/football/teams/496.png' }
      },
      goals: { home: 2, away: 1 },
      score: {
        fulltime: { home: 2, away: 1 }
      },
      bookmaker_name: 'Bet365',
      suspended: false,
      markets: [
        {
          name: 'Match Winner',
          values: [
            { value: 'Home', odd: '1.42' },
            { value: 'Draw', odd: '3.80' },
            { value: 'Away', odd: '6.50' }
          ]
        },
        {
          name: 'Both Teams to Score',
          values: [
            { value: 'Yes', odd: '1.15' },
            { value: 'No', odd: '5.20' }
          ]
        },
        {
          name: 'Goals Over/Under',
          values: [
            { value: 'Over 3.5', odd: '1.85' },
            { value: 'Under 3.5', odd: '1.95' }
          ]
        },
        {
          name: 'Double Chance',
          values: [
            { value: 'Home/Draw', odd: '1.10' },
            { value: 'Home/Away', odd: '1.22' },
            { value: 'Draw/Away', odd: '2.60' }
          ]
        }
      ]
    },

    // 2. LIVE: Arsenal vs Chelsea (Premier League)
    {
      fixture_id: 1002,
      fixture: {
        id: 1002,
        date: m2Date.iso,
        status: { long: 'First Half', short: '1H', elapsed: 36 },
        timestamp: m2Date.timestamp
      },
      league: {
        id: 39,
        name: 'Premier League',
        country: 'England',
        logo: 'https://media.api-sports.io/football/leagues/39.png',
        flag: 'https://media.api-sports.io/flags/gb.svg',
        round: 'Regular Season - 28'
      },
      teams: {
        home: { name: 'Arsenal', logo: 'https://media.api-sports.io/football/teams/42.png' },
        away: { name: 'Chelsea', logo: 'https://media.api-sports.io/football/teams/49.png' }
      },
      goals: { home: 1, away: 0 },
      score: {
        fulltime: { home: 1, away: 0 }
      },
      bookmaker_name: 'Bet365',
      suspended: false,
      markets: [
        {
          name: 'Match Winner',
          values: [
            { value: 'Home', odd: '1.60' },
            { value: 'Draw', odd: '3.60' },
            { value: 'Away', odd: '5.20' }
          ]
        },
        {
          name: 'Both Teams to Score',
          values: [
            { value: 'Yes', odd: '1.80' },
            { value: 'No', odd: '1.95' }
          ]
        },
        {
          name: 'Goals Over/Under',
          values: [
            { value: 'Over 2.5', odd: '1.75' },
            { value: 'Under 2.5', odd: '2.05' }
          ]
        },
        {
          name: 'Double Chance',
          values: [
            { value: 'Home/Draw', odd: '1.14' },
            { value: 'Home/Away', odd: '1.25' },
            { value: 'Draw/Away', odd: '2.20' }
          ]
        }
      ]
    },

    // 3. TODAY: AC Milan vs Napoli (Serie A)
    {
      fixture_id: 1003,
      fixture: {
        id: 1003,
        date: today2.iso,
        status: { long: 'Not Started', short: 'NS', elapsed: 0 },
        timestamp: today2.timestamp
      },
      league: {
        id: 135,
        name: 'Serie A',
        country: 'Italy',
        logo: 'https://media.api-sports.io/football/leagues/135.png',
        flag: 'https://media.api-sports.io/flags/it.svg',
        round: 'Giornata 29'
      },
      teams: {
        home: { name: 'AC Milan', logo: 'https://media.api-sports.io/football/teams/489.png' },
        away: { name: 'Napoli', logo: 'https://media.api-sports.io/football/teams/492.png' }
      },
      goals: { home: 0, away: 0 },
      score: {
        fulltime: { home: 0, away: 0 }
      },
      bookmaker_name: 'Bet365',
      suspended: false,
      markets: [
        {
          name: 'Match Winner',
          values: [
            { value: 'Home', odd: '2.30' },
            { value: 'Draw', odd: '3.30' },
            { value: 'Away', odd: '3.10' }
          ]
        },
        {
          name: 'Both Teams to Score',
          values: [
            { value: 'Yes', odd: '1.75' },
            { value: 'No', odd: '2.05' }
          ]
        },
        {
          name: 'Goals Over/Under',
          values: [
            { value: 'Over 2.5', odd: '1.85' },
            { value: 'Under 2.5', odd: '1.95' }
          ]
        },
        {
          name: 'Double Chance',
          values: [
            { value: 'Home/Draw', odd: '1.35' },
            { value: 'Home/Away', odd: '1.30' },
            { value: 'Draw/Away', odd: '1.60' }
          ]
        }
      ]
    },

    // 4. TODAY: Real Madrid vs FC Barcelona (La Liga)
    {
      fixture_id: 1004,
      fixture: {
        id: 1004,
        date: today3.iso,
        status: { long: 'Not Started', short: 'NS', elapsed: 0 },
        timestamp: today3.timestamp
      },
      league: {
        id: 140,
        name: 'La Liga',
        country: 'Spain',
        logo: 'https://media.api-sports.io/football/leagues/140.png',
        flag: 'https://media.api-sports.io/flags/es.svg',
        round: 'Jornada 29'
      },
      teams: {
        home: { name: 'Real Madrid', logo: 'https://media.api-sports.io/football/teams/541.png' },
        away: { name: 'FC Barcelona', logo: 'https://media.api-sports.io/football/teams/529.png' }
      },
      goals: { home: 0, away: 0 },
      score: {
        fulltime: { home: 0, away: 0 }
      },
      bookmaker_name: 'Bet365',
      suspended: false,
      markets: [
        {
          name: 'Match Winner',
          values: [
            { value: 'Home', odd: '2.15' },
            { value: 'Draw', odd: '3.65' },
            { value: 'Away', odd: '3.05' }
          ]
        },
        {
          name: 'Both Teams to Score',
          values: [
            { value: 'Yes', odd: '1.55' },
            { value: 'No', odd: '2.40' }
          ]
        },
        {
          name: 'Goals Over/Under',
          values: [
            { value: 'Over 2.5', odd: '1.60' },
            { value: 'Under 2.5', odd: '2.30' }
          ]
        },
        {
          name: 'Double Chance',
          values: [
            { value: 'Home/Draw', odd: '1.35' },
            { value: 'Home/Away', odd: '1.25' },
            { value: 'Draw/Away', odd: '1.65' }
          ]
        }
      ]
    },

    // 5. TODAY: Manchester City vs Liverpool (Premier League)
    {
      fixture_id: 1005,
      fixture: {
        id: 1005,
        date: today1.iso,
        status: { long: 'Not Started', short: 'NS', elapsed: 0 },
        timestamp: today1.timestamp
      },
      league: {
        id: 39,
        name: 'Premier League',
        country: 'England',
        logo: 'https://media.api-sports.io/football/leagues/39.png',
        flag: 'https://media.api-sports.io/flags/gb.svg',
        round: 'Regular Season - 28'
      },
      teams: {
        home: { name: 'Manchester City', logo: 'https://media.api-sports.io/football/teams/50.png' },
        away: { name: 'Liverpool', logo: 'https://media.api-sports.io/football/teams/40.png' }
      },
      goals: { home: 0, away: 0 },
      score: {
        fulltime: { home: 0, away: 0 }
      },
      bookmaker_name: 'Bet365',
      suspended: false,
      markets: [
        {
          name: 'Match Winner',
          values: [
            { value: 'Home', odd: '2.00' },
            { value: 'Draw', odd: '3.75' },
            { value: 'Away', odd: '3.40' }
          ]
        },
        {
          name: 'Both Teams to Score',
          values: [
            { value: 'Yes', odd: '1.50' },
            { value: 'No', odd: '2.50' }
          ]
        },
        {
          name: 'Goals Over/Under',
          values: [
            { value: 'Over 2.5', odd: '1.55' },
            { value: 'Under 2.5', odd: '2.40' }
          ]
        },
        {
          name: 'Double Chance',
          values: [
            { value: 'Home/Draw', odd: '1.30' },
            { value: 'Home/Away', odd: '1.25' },
            { value: 'Draw/Away', odd: '1.75' }
          ]
        }
      ]
    },

    // 6. TODAY: Paris Saint Germain vs Marseille (Ligue 1)
    {
      fixture_id: 1006,
      fixture: {
        id: 1006,
        date: today4.iso,
        status: { long: 'Not Started', short: 'NS', elapsed: 0 },
        timestamp: today4.timestamp
      },
      league: {
        id: 61,
        name: 'Ligue 1',
        country: 'France',
        logo: 'https://media.api-sports.io/football/leagues/61.png',
        flag: 'https://media.api-sports.io/flags/fr.svg',
        round: 'Journée 26'
      },
      teams: {
        home: { name: 'Paris Saint Germain', logo: 'https://media.api-sports.io/football/teams/85.png' },
        away: { name: 'Marseille', logo: 'https://media.api-sports.io/football/teams/81.png' }
      },
      goals: { home: 0, away: 0 },
      score: {
        fulltime: { home: 0, away: 0 }
      },
      bookmaker_name: 'Bet365',
      suspended: false,
      markets: [
        {
          name: 'Match Winner',
          values: [
            { value: 'Home', odd: '1.50' },
            { value: 'Draw', odd: '4.40' },
            { value: 'Away', odd: '5.80' }
          ]
        },
        {
          name: 'Both Teams to Score',
          values: [
            { value: 'Yes', odd: '1.65' },
            { value: 'No', odd: '2.15' }
          ]
        },
        {
          name: 'Goals Over/Under',
          values: [
            { value: 'Over 2.5', odd: '1.60' },
            { value: 'Under 2.5', odd: '2.30' }
          ]
        },
        {
          name: 'Double Chance',
          values: [
            { value: 'Home/Draw', odd: '1.12' },
            { value: 'Home/Away', odd: '1.20' },
            { value: 'Draw/Away', odd: '2.40' }
          ]
        }
      ]
    },

    // 7. TOMORROW: AS Roma vs Lazio (Serie A)
    {
      fixture_id: 1007,
      fixture: {
        id: 1007,
        date: tom1.iso,
        status: { long: 'Not Started', short: 'NS', elapsed: 0 },
        timestamp: tom1.timestamp
      },
      league: {
        id: 135,
        name: 'Serie A',
        country: 'Italy',
        logo: 'https://media.api-sports.io/football/leagues/135.png',
        flag: 'https://media.api-sports.io/flags/it.svg',
        round: 'Giornata 29'
      },
      teams: {
        home: { name: 'AS Roma', logo: 'https://media.api-sports.io/football/teams/497.png' },
        away: { name: 'Lazio', logo: 'https://media.api-sports.io/football/teams/487.png' }
      },
      goals: { home: 0, away: 0 },
      score: {
        fulltime: { home: 0, away: 0 }
      },
      bookmaker_name: 'Bet365',
      suspended: false,
      markets: [
        {
          name: 'Match Winner',
          values: [
            { value: 'Home', odd: '2.45' },
            { value: 'Draw', odd: '3.15' },
            { value: 'Away', odd: '3.00' }
          ]
        },
        {
          name: 'Both Teams to Score',
          values: [
            { value: 'Yes', odd: '1.85' },
            { value: 'No', odd: '1.90' }
          ]
        },
        {
          name: 'Goals Over/Under',
          values: [
            { value: 'Over 2.5', odd: '2.05' },
            { value: 'Under 2.5', odd: '1.75' }
          ]
        },
        {
          name: 'Double Chance',
          values: [
            { value: 'Home/Draw', odd: '1.38' },
            { value: 'Home/Away', odd: '1.32' },
            { value: 'Draw/Away', odd: '1.55' }
          ]
        }
      ]
    },

    // 8. TOMORROW: Bayern Munich vs Borussia Dortmund (Bundesliga)
    {
      fixture_id: 1008,
      fixture: {
        id: 1008,
        date: tom2.iso,
        status: { long: 'Not Started', short: 'NS', elapsed: 0 },
        timestamp: tom2.timestamp
      },
      league: {
        id: 78,
        name: 'Bundesliga',
        country: 'Germany',
        logo: 'https://media.api-sports.io/football/leagues/78.png',
        flag: 'https://media.api-sports.io/flags/de.svg',
        round: 'Spieltag 26'
      },
      teams: {
        home: { name: 'Bayern Munich', logo: 'https://media.api-sports.io/football/teams/157.png' },
        away: { name: 'Borussia Dortmund', logo: 'https://media.api-sports.io/football/teams/165.png' }
      },
      goals: { home: 0, away: 0 },
      score: {
        fulltime: { home: 0, away: 0 }
      },
      bookmaker_name: 'Bet365',
      suspended: false,
      markets: [
        {
          name: 'Match Winner',
          values: [
            { value: 'Home', odd: '1.60' },
            { value: 'Draw', odd: '4.30' },
            { value: 'Away', odd: '4.80' }
          ]
        },
        {
          name: 'Both Teams to Score',
          values: [
            { value: 'Yes', odd: '1.45' },
            { value: 'No', odd: '2.60' }
          ]
        },
        {
          name: 'Goals Over/Under',
          values: [
            { value: 'Over 2.5', odd: '1.40' },
            { value: 'Under 2.5', odd: '2.80' }
          ]
        },
        {
          name: 'Double Chance',
          values: [
            { value: 'Home/Draw', odd: '1.18' },
            { value: 'Home/Away', odd: '1.20' },
            { value: 'Draw/Away', odd: '2.25' }
          ]
        }
      ]
    },

    // 9. TOMORROW: Atletico Madrid vs Athletic Club (La Liga)
    {
      fixture_id: 1009,
      fixture: {
        id: 1009,
        date: tom3.iso,
        status: { long: 'Not Started', short: 'NS', elapsed: 0 },
        timestamp: tom3.timestamp
      },
      league: {
        id: 140,
        name: 'La Liga',
        country: 'Spain',
        logo: 'https://media.api-sports.io/football/leagues/140.png',
        flag: 'https://media.api-sports.io/flags/es.svg',
        round: 'Jornada 29'
      },
      teams: {
        home: { name: 'Atletico Madrid', logo: 'https://media.api-sports.io/football/teams/530.png' },
        away: { name: 'Athletic Club', logo: 'https://media.api-sports.io/football/teams/531.png' }
      },
      goals: { home: 0, away: 0 },
      score: {
        fulltime: { home: 0, away: 0 }
      },
      bookmaker_name: 'Bet365',
      suspended: false,
      markets: [
        {
          name: 'Match Winner',
          values: [
            { value: 'Home', odd: '1.85' },
            { value: 'Draw', odd: '3.40' },
            { value: 'Away', odd: '4.50' }
          ]
        },
        {
          name: 'Both Teams to Score',
          values: [
            { value: 'Yes', odd: '1.95' },
            { value: 'No', odd: '1.80' }
          ]
        },
        {
          name: 'Goals Over/Under',
          values: [
            { value: 'Over 2.5', odd: '2.10' },
            { value: 'Under 2.5', odd: '1.70' }
          ]
        },
        {
          name: 'Double Chance',
          values: [
            { value: 'Home/Draw', odd: '1.20' },
            { value: 'Home/Away', odd: '1.28' },
            { value: 'Draw/Away', odd: '1.90' }
          ]
        }
      ]
    },

    // 10. TOMORROW: Real Madrid vs Manchester City (UEFA Champions League)
    {
      fixture_id: 1010,
      fixture: {
        id: 1010,
        date: tom4.iso,
        status: { long: 'Not Started', short: 'NS', elapsed: 0 },
        timestamp: tom4.timestamp
      },
      league: {
        id: 2,
        name: 'UEFA Champions League',
        country: 'World',
        logo: 'https://media.api-sports.io/football/leagues/2.png',
        flag: 'https://media.api-sports.io/flags/world.svg',
        round: 'Quarter-finals'
      },
      teams: {
        home: { name: 'Real Madrid', logo: 'https://media.api-sports.io/football/teams/541.png' },
        away: { name: 'Manchester City', logo: 'https://media.api-sports.io/football/teams/50.png' }
      },
      goals: { home: 0, away: 0 },
      score: {
        fulltime: { home: 0, away: 0 }
      },
      bookmaker_name: 'Bet365',
      suspended: false,
      markets: [
        {
          name: 'Match Winner',
          values: [
            { value: 'Home', odd: '2.65' },
            { value: 'Draw', odd: '3.50' },
            { value: 'Away', odd: '2.50' }
          ]
        },
        {
          name: 'Both Teams to Score',
          values: [
            { value: 'Yes', odd: '1.55' },
            { value: 'No', odd: '2.35' }
          ]
        },
        {
          name: 'Goals Over/Under',
          values: [
            { value: 'Over 2.5', odd: '1.65' },
            { value: 'Under 2.5', odd: '2.20' }
          ]
        },
        {
          name: 'Double Chance',
          values: [
            { value: 'Home/Draw', odd: '1.50' },
            { value: 'Home/Away', odd: '1.28' },
            { value: 'Draw/Away', odd: '1.45' }
          ]
        }
      ]
    }
  ];
}
