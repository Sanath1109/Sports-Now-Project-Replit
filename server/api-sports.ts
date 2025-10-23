import { Match, SportType, TopScorersResponse, Team, TeamSearchResult, PlayerSearchResult } from "@shared/schema";

const API_KEY = process.env.API_SPORTS_KEY;
const FOOTBALL_DATA_API_KEY = process.env.FOOTBALL_DATA_API_KEY;
const FOOTBALL_DATA_BASE_URL = "https://api.football-data.org/v4";
const BASKETBALL_BASE_URL = "https://v1.basketball.api-sports.io";
const F1_BASE_URL = "https://v1.formula-1.api-sports.io";

interface FootballDataMatch {
  id: number;
  utcDate: string;
  status: string;
  minute?: number;
  competition: {
    name: string;
  };
  area: {
    name: string;
  };
  homeTeam: {
    name: string;
    shortName: string;
  };
  awayTeam: {
    name: string;
    shortName: string;
  };
  score: {
    fullTime: {
      home: number | null;
      away: number | null;
    };
    halfTime?: {
      home: number | null;
      away: number | null;
    };
  };
}

interface APIFootballFixture {
  fixture: {
    id: number;
    date: string;
    status: {
      long: string;
      short: string;
      elapsed: number | null;
    };
  };
  league: {
    name: string;
    country: string;
  };
  teams: {
    home: {
      name: string;
    };
    away: {
      name: string;
    };
  };
  goals: {
    home: number | null;
    away: number | null;
  };
}

function mapAPIStatus(status: string): "live" | "upcoming" | "finished" {
  const liveStatuses = ["1H", "HT", "2H", "ET", "BT", "P", "LIVE"];
  const finishedStatuses = ["FT", "AET", "PEN", "PST", "CANC", "ABD", "AWD", "WO"];
  
  if (liveStatuses.includes(status)) return "live";
  if (finishedStatuses.includes(status)) return "finished";
  return "upcoming";
}

function mapFootballDataStatus(status: string): "live" | "upcoming" | "finished" {
  const liveStatuses = ["IN_PLAY", "PAUSED"];
  const finishedStatuses = ["FINISHED", "AWARDED"];
  
  if (liveStatuses.includes(status)) return "live";
  if (finishedStatuses.includes(status)) return "finished";
  // POSTPONED, CANCELLED, SUSPENDED, SCHEDULED, TIMED all show as upcoming
  return "upcoming";
}

// Cache for football matches to avoid hitting rate limit (10 requests/minute)
let footballMatchesCache: Match[] | null = null;
let footballCacheTimestamp: number = 0;
let footballFetchInProgress: Promise<Match[]> | null = null;
const CACHE_DURATION_MS = 5 * 60 * 1000; // 5 minutes

export async function fetchFootballMatches(): Promise<Match[]> {
  // Check cache first to avoid rate limit
  const now = Date.now();
  if (footballMatchesCache && (now - footballCacheTimestamp) < CACHE_DURATION_MS) {
    console.log(`Football: Returning cached data (${footballMatchesCache.length} matches, age: ${Math.round((now - footballCacheTimestamp) / 1000)}s)`);
    return footballMatchesCache;
  }

  // If a fetch is already in progress, wait for it instead of starting a new one
  if (footballFetchInProgress) {
    console.log('Football: Fetch already in progress, waiting for result...');
    return footballFetchInProgress;
  }

  // Start new fetch and store the promise
  footballFetchInProgress = (async () => {
    try {
      return await performFootballFetch();
    } finally {
      footballFetchInProgress = null;
    }
  })();

  return footballFetchInProgress;
}

async function performFootballFetch(): Promise<Match[]> {
  const sampleData: Match[] = [
    {
      id: "football-1",
      homeTeam: "Manchester United",
      awayTeam: "Liverpool",
      homeScore: 2,
      awayScore: 2,
      status: "live" as const,
      time: "15:00",
      date: "Oct 12, 2025",
      league: "Premier League",
      country: "England",
      sport: "football" as SportType,
      minute: "78",
    },
    {
      id: "football-2",
      homeTeam: "Real Madrid",
      awayTeam: "Barcelona",
      homeScore: 1,
      awayScore: 3,
      status: "finished" as const,
      time: "20:00",
      date: "Oct 11, 2025",
      league: "La Liga",
      country: "Spain",
      sport: "football" as SportType,
    },
    {
      id: "football-3",
      homeTeam: "Bayern Munich",
      awayTeam: "Borussia Dortmund",
      status: "upcoming" as const,
      time: "18:30",
      date: "Oct 13, 2025",
      league: "Bundesliga",
      country: "Germany",
      sport: "football" as SportType,
    },
  ];

  try {
    // Top 4 competitions to fetch for 2025-26 season (4 requests leaves 6 for scorer APIs)
    const competitions = [
      { code: 'PL', name: 'Premier League' },           // England
      { code: 'PD', name: 'La Liga' },                  // Spain
      { code: 'BL1', name: 'Bundesliga' },              // Germany
      { code: 'SA', name: 'Serie A' },                  // Italy
    ];

    const allMatches: Match[] = [];
    
    // Fetch matches for each competition in parallel
    const fetchPromises = competitions.map(async (comp) => {
      try {
        const response = await fetch(
          `${FOOTBALL_DATA_BASE_URL}/competitions/${comp.code}/matches?season=2025`,
          {
            headers: {
              'X-Auth-Token': FOOTBALL_DATA_API_KEY!,
            },
          }
        );

        if (!response.ok) {
          console.log(`Football: ${comp.name} returned ${response.status}, skipping`);
          return [];
        }

        const data = await response.json();
        
        if (!data.matches || !Array.isArray(data.matches) || data.matches.length === 0) {
          console.log(`Football: No matches found for ${comp.name}`);
          return [];
        }

        const matches: Match[] = data.matches.map((match: FootballDataMatch) => {
          const matchDate = new Date(match.utcDate);
          return {
            id: `football-${match.id}`,
            homeTeam: match.homeTeam.name,
            awayTeam: match.awayTeam.name,
            homeScore: match.score?.fullTime?.home ?? undefined,
            awayScore: match.score?.fullTime?.away ?? undefined,
            status: mapFootballDataStatus(match.status),
            time: matchDate.toLocaleTimeString('en-US', { 
              hour: '2-digit', 
              minute: '2-digit',
              hour12: false 
            }),
            date: matchDate.toLocaleDateString('en-US', {
              month: 'short',
              day: 'numeric',
              year: 'numeric'
            }),
            league: match.competition.name,
            country: match.area.name,
            sport: "football" as SportType,
            minute: match.minute ? `${match.minute}` : undefined,
          };
        });

        console.log(`Football: Fetched ${matches.length} matches from ${comp.name}`);
        return matches;
      } catch (error) {
        console.error(`Football: Error fetching ${comp.name}:`, error);
        return [];
      }
    });

    const resultsArray = await Promise.all(fetchPromises);
    resultsArray.forEach(matches => allMatches.push(...matches));

    if (allMatches.length === 0) {
      console.log("Football: No matches found from any competition, using sample data");
      return sampleData;
    }

    console.log(`Football: Successfully fetched ${allMatches.length} total matches from ${competitions.length} competitions`);
    
    // Update cache
    footballMatchesCache = allMatches;
    footballCacheTimestamp = Date.now();
    
    return allMatches;
  } catch (error) {
    console.error('Football-Data.org API error:', error);
    return sampleData;
  }
}

// Cache for top scorers to avoid hitting rate limit
const topScorersCache = new Map<string, { data: TopScorersResponse; timestamp: number }>();

async function fetchWithRetry(url: string, headers: HeadersInit, maxRetries = 2): Promise<Response> {
  for (let i = 0; i <= maxRetries; i++) {
    const response = await fetch(url, { headers });
    
    // If not rate limited, return response
    if (response.status !== 429) {
      return response;
    }
    
    // If this was the last retry, return the 429 response
    if (i === maxRetries) {
      return response;
    }
    
    // Wait before retrying (exponential backoff: 1s, 2s, 4s...)
    const waitTime = Math.pow(2, i) * 1000;
    console.log(`Top Scorers: Rate limited, retrying in ${waitTime}ms...`);
    await new Promise(resolve => setTimeout(resolve, waitTime));
  }
  
  throw new Error('Max retries exceeded');
}

export async function fetchTopScorers(competitionCode: string): Promise<TopScorersResponse | null> {
  const cacheKey = competitionCode;
  const cached = topScorersCache.get(cacheKey);
  const now = Date.now();

  if (cached && (now - cached.timestamp) < CACHE_DURATION_MS) {
    console.log(`Top Scorers: Returning cached data for ${competitionCode}`);
    return cached.data;
  }

  try {
    const response = await fetchWithRetry(
      `${FOOTBALL_DATA_BASE_URL}/competitions/${competitionCode}/scorers?limit=20`,
      { 'X-Auth-Token': FOOTBALL_DATA_API_KEY! }
    );

    if (!response.ok) {
      if (response.status === 429) {
        console.log(`Top Scorers: Rate limit exceeded for ${competitionCode} after retries`);
      } else {
        console.log(`Top Scorers: ${competitionCode} returned ${response.status}`);
      }
      return null;
    }

    const data = await response.json();
    
    // Cache the result
    topScorersCache.set(cacheKey, { data, timestamp: now });
    console.log(`Top Scorers: Fetched ${data.scorers?.length || 0} scorers for ${competitionCode}`);
    
    return data;
  } catch (error) {
    console.error(`Top Scorers: Error fetching for ${competitionCode}:`, error);
    return null;
  }
}

// Cache for team searches
const teamCache = new Map<number, { data: Team; timestamp: number }>();

export async function fetchTeamDetails(teamId: number): Promise<Team | null> {
  const cached = teamCache.get(teamId);
  const now = Date.now();

  if (cached && (now - cached.timestamp) < CACHE_DURATION_MS) {
    console.log(`Team: Returning cached data for team ${teamId}`);
    return cached.data;
  }

  try {
    const response = await fetch(
      `${FOOTBALL_DATA_BASE_URL}/teams/${teamId}`,
      {
        headers: {
          'X-Auth-Token': FOOTBALL_DATA_API_KEY!,
        },
      }
    );

    if (!response.ok) {
      console.log(`Team: ${teamId} returned ${response.status}`);
      return null;
    }

    const data = await response.json();
    
    // Cache the result
    teamCache.set(teamId, { data, timestamp: now });
    console.log(`Team: Fetched details for ${data.name}`);
    
    return data;
  } catch (error) {
    console.error(`Team: Error fetching team ${teamId}:`, error);
    return null;
  }
}

export async function fetchTeamMatches(teamId: number): Promise<Match[]> {
  try {
    const response = await fetch(
      `${FOOTBALL_DATA_BASE_URL}/teams/${teamId}/matches`,
      {
        headers: {
          'X-Auth-Token': FOOTBALL_DATA_API_KEY!,
        },
      }
    );

    if (!response.ok) {
      console.log(`Team Matches: ${teamId} returned ${response.status}`);
      return [];
    }

    const data = await response.json();
    
    if (!data.matches || !Array.isArray(data.matches)) {
      return [];
    }

    const matches: Match[] = data.matches.map((match: FootballDataMatch) => {
      const matchDate = new Date(match.utcDate);
      return {
        id: `football-${match.id}`,
        homeTeam: match.homeTeam.name,
        awayTeam: match.awayTeam.name,
        homeScore: match.score?.fullTime?.home ?? undefined,
        awayScore: match.score?.fullTime?.away ?? undefined,
        status: mapFootballDataStatus(match.status),
        time: matchDate.toLocaleTimeString('en-US', { 
          hour: '2-digit', 
          minute: '2-digit',
          hour12: false 
        }),
        date: matchDate.toLocaleDateString('en-US', {
          month: 'short',
          day: 'numeric',
          year: 'numeric'
        }),
        league: match.competition.name,
        country: match.area.name,
        sport: "football" as SportType,
        minute: match.minute ? `${match.minute}` : undefined,
      };
    });

    console.log(`Team Matches: Fetched ${matches.length} matches for team ${teamId}`);
    return matches;
  } catch (error) {
    console.error(`Team Matches: Error fetching for team ${teamId}:`, error);
    return [];
  }
}

interface APIBasketballGame {
  id: number;
  date: string;
  time: string;
  status: string;
  teams: {
    home: {
      name: string;
    };
    away: {
      name: string;
    };
  };
  scores: {
    home: {
      total: number | null;
    };
    away: {
      total: number | null;
    };
  };
  league: {
    name: string;
  };
  quarter?: string;
}

export async function fetchBasketballMatches(): Promise<Match[]> {
  // Sample basketball data (fallback if API fails or returns no data)
  const sampleData: Match[] = [
    {
      id: "basketball-1",
      homeTeam: "Lakers",
      awayTeam: "Warriors",
      homeScore: 98,
      awayScore: 102,
      status: "live" as const,
      time: "19:00",
      date: "Oct 12, 2025",
      league: "NBA",
      country: "USA",
      sport: "basketball" as SportType,
      minute: "Q4 2:30",
    },
    {
      id: "basketball-2",
      homeTeam: "Celtics",
      awayTeam: "Heat",
      status: "upcoming" as const,
      time: "19:30",
      date: "Oct 12, 2025",
      league: "NBA Playoffs",
      country: "USA",
      sport: "basketball" as SportType,
    },
  ];

  if (!API_KEY) {
    console.log("Basketball: API_SPORTS_KEY not configured, using sample data");
    return sampleData;
  }

  try {
    const today = new Date().toISOString().split('T')[0];
    const response = await fetch(`${BASKETBALL_BASE_URL}/games?date=${today}`, {
      headers: {
        'x-apisports-key': API_KEY,
      },
    });

    if (!response.ok) {
      const errorText = await response.text();
      console.error(`Basketball API error: ${response.status} - ${errorText}`);
      return sampleData;
    }

    const data = await response.json();
    
    if (!data.response || !Array.isArray(data.response) || data.response.length === 0) {
      console.log("Basketball: No games found for today, using sample data");
      return sampleData;
    }

    const matches: Match[] = data.response.slice(0, 20).map((game: any) => {
      const status = game.status?.short || game.status || 'NS';
      const statusStr = typeof status === 'string' ? status : String(status);
      const isLive = statusStr.toLowerCase().includes('q') || statusStr.toLowerCase() === 'live';
      const isFinished = statusStr.toLowerCase() === 'finished' || statusStr.toLowerCase() === 'ft';
      
      const gameDate = new Date(game.date);
      return {
        id: `basketball-${game.id}`,
        homeTeam: game.teams?.home?.name || 'Unknown',
        awayTeam: game.teams?.away?.name || 'Unknown',
        homeScore: game.scores?.home?.total ?? undefined,
        awayScore: game.scores?.away?.total ?? undefined,
        status: isLive ? 'live' : isFinished ? 'finished' : 'upcoming',
        time: game.time || gameDate.toLocaleTimeString('en-US', { 
          hour: '2-digit', 
          minute: '2-digit',
          hour12: false 
        }),
        date: gameDate.toLocaleDateString('en-US', {
          month: 'short',
          day: 'numeric',
          year: 'numeric'
        }),
        league: game.league?.name || 'Basketball',
        country: game.league?.country || game.country?.name || 'International',
        sport: "basketball" as SportType,
        minute: game.quarter,
      };
    });

    console.log(`Basketball: Successfully fetched ${matches.length} games from API`);
    return matches;
  } catch (error) {
    console.error('Basketball API error:', error);
    return sampleData;
  }
}

interface APIF1Race {
  id: number;
  competition: {
    name: string;
    location: {
      country: string;
      city: string;
    };
  };
  circuit: {
    name: string;
  };
  date: string;
  status: string;
  type: string;
  laps?: {
    current: number | null;
    total: number;
  };
}

export async function fetchF1Matches(): Promise<Match[]> {
  // Sample F1 data (fallback if API fails or returns no data)
  const sampleData: Match[] = [
    {
      id: "f1-1",
      homeTeam: "Max Verstappen",
      awayTeam: "Lewis Hamilton",
      status: "upcoming" as const,
      time: "15:00",
      date: "Oct 12, 2025",
      league: "Monaco Grand Prix",
      country: "Monaco",
      sport: "f1" as SportType,
    },
  ];

  if (!API_KEY) {
    console.log("F1: API_SPORTS_KEY not configured, using sample data");
    return sampleData;
  }

  try {
    const today = new Date().toISOString().split('T')[0];
    const response = await fetch(`${F1_BASE_URL}/races?date=${today}`, {
      headers: {
        'x-apisports-key': API_KEY,
      },
    });

    if (!response.ok) {
      const errorText = await response.text();
      console.error(`F1 API error: ${response.status} - ${errorText}`);
      return sampleData;
    }

    const data = await response.json();
    
    if (!data.response || !Array.isArray(data.response) || data.response.length === 0) {
      console.log("F1: No races found for today, using sample data");
      return sampleData;
    }

    const matches: Match[] = data.response.slice(0, 20).map((race: any) => {
      const status = race.status || 'Scheduled';
      const statusStr = typeof status === 'string' ? status : String(status);
      const isLive = statusStr.toLowerCase() === 'in progress' || statusStr.toLowerCase() === 'live';
      const isFinished = statusStr.toLowerCase() === 'completed' || statusStr.toLowerCase() === 'finished';
      
      const raceDate = new Date(race.date);
      return {
        id: `f1-${race.id}`,
        homeTeam: race.competition?.location?.country || 'F1',
        awayTeam: race.circuit?.name || 'Grand Prix',
        status: isLive ? 'live' : isFinished ? 'finished' : 'upcoming',
        time: raceDate.toLocaleTimeString('en-US', { 
          hour: '2-digit', 
          minute: '2-digit',
          hour12: false 
        }),
        date: raceDate.toLocaleDateString('en-US', {
          month: 'short',
          day: 'numeric',
          year: 'numeric'
        }),
        league: race.competition?.name || 'Formula 1',
        country: race.competition?.location?.country || 'International',
        sport: "f1" as SportType,
        minute: race.laps?.current ? `Lap ${race.laps.current}/${race.laps.total}` : undefined,
      };
    });

    console.log(`F1: Successfully fetched ${matches.length} races from API`);
    return matches;
  } catch (error) {
    console.error('F1 API error:', error);
    return sampleData;
  }
}

// For MVP, we'll use football API and add sample data for other sports
// In production, you'd use specific APIs for each sport
export async function fetchMatchesBySport(sport: SportType): Promise<Match[]> {
  switch (sport) {
    case "football":
      return fetchFootballMatches();
    
    case "basketball":
      return fetchBasketballMatches();
    
    case "f1":
      return fetchF1Matches();
    
    case "cricket":
      // Sample cricket data (API integration coming soon - API-Sports doesn't offer Cricket)
      return [
        {
          id: "cricket-1",
          homeTeam: "India",
          awayTeam: "Australia",
          homeScore: 287,
          awayScore: 156,
          status: "live" as const,
          time: "14:30",
          date: "Oct 12, 2025",
          league: "ICC World Cup",
          country: "India",
          sport: "cricket" as SportType,
        },
        {
          id: "cricket-2",
          homeTeam: "England",
          awayTeam: "Pakistan",
          status: "upcoming" as const,
          time: "09:00",
          date: "Oct 13, 2025",
          league: "Test Series",
          country: "England",
          sport: "cricket" as SportType,
        },
      ];
    
    case "tennis":
      // Sample tennis data (API integration coming soon - API-Sports doesn't offer Tennis)
      return [
        {
          id: "tennis-1",
          homeTeam: "Djokovic",
          awayTeam: "Nadal",
          homeScore: 2,
          awayScore: 1,
          status: "live" as const,
          time: "16:00",
          date: "Oct 12, 2025",
          league: "Wimbledon",
          country: "England",
          sport: "tennis" as SportType,
        },
      ];
    
    case "chess":
      // Sample chess data (API integration coming soon - API-Sports doesn't offer Chess)
      return [
        {
          id: "chess-1",
          homeTeam: "Magnus Carlsen",
          awayTeam: "Hikaru Nakamura",
          status: "upcoming" as const,
          time: "12:00",
          date: "Oct 13, 2025",
          league: "World Championship",
          country: "Norway",
          sport: "chess" as SportType,
        },
      ];
    
    default:
      return [];
  }
}

export async function fetchAllMatches(): Promise<Record<SportType, Match[]>> {
  const sports: SportType[] = ["football", "cricket", "basketball", "f1", "tennis", "chess"];
  
  const results = await Promise.all(
    sports.map(sport => fetchMatchesBySport(sport))
  );
  
  return sports.reduce((acc, sport, index) => {
    acc[sport] = results[index];
    return acc;
  }, {} as Record<SportType, Match[]>);
}
