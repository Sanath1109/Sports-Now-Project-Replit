import { MatchCard } from "../MatchCard";

export default function MatchCardExample() {
  return (
    <div className="space-y-4 max-w-md">
      <MatchCard
        homeTeam="Manchester United"
        awayTeam="Liverpool"
        homeScore={2}
        awayScore={1}
        status="live"
        time="15:00"
        competition="Premier League"
        sport="football"
        minute="67"
      />
      <MatchCard
        homeTeam="India"
        awayTeam="Australia"
        status="upcoming"
        time="14:30"
        competition="ICC World Cup"
        sport="cricket"
      />
      <MatchCard
        homeTeam="Lakers"
        awayTeam="Warriors"
        homeScore={98}
        awayScore={102}
        status="finished"
        time="19:00"
        competition="NBA"
        sport="basketball"
      />
    </div>
  );
}
