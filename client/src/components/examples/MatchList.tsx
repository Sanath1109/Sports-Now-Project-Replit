import { MatchList } from "../MatchList";

export default function MatchListExample() {
  const matches = [
    {
      homeTeam: "Barcelona",
      awayTeam: "Real Madrid",
      homeScore: 2,
      awayScore: 2,
      status: "live" as const,
      time: "20:00",
      competition: "La Liga",
      sport: "football" as const,
      minute: "78",
    },
    {
      homeTeam: "Pakistan",
      awayTeam: "England",
      homeScore: 245,
      awayScore: 180,
      status: "live" as const,
      time: "10:00",
      competition: "Test Series",
      sport: "cricket" as const,
    },
    {
      homeTeam: "Celtics",
      awayTeam: "Heat",
      status: "upcoming" as const,
      time: "19:30",
      competition: "NBA Playoffs",
      sport: "basketball" as const,
    },
  ];

  return <MatchList matches={matches} />;
}
