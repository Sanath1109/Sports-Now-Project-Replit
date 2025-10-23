import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { LiveIndicator } from "./LiveIndicator";

export type MatchStatus = "live" | "upcoming" | "finished";

export interface MatchCardProps {
  homeTeam: string;
  awayTeam: string;
  homeScore?: number;
  awayScore?: number;
  status: MatchStatus;
  time: string;
  date: string;
  league: string;
  country: string;
  sport: "football" | "cricket" | "basketball" | "f1" | "tennis" | "chess";
  minute?: string;
}

export function MatchCard({
  homeTeam,
  awayTeam,
  homeScore,
  awayScore,
  status,
  time,
  date,
  league,
  country,
  sport,
  minute,
}: MatchCardProps) {
  const isLive = status === "live";
  const isFinished = status === "finished";

  return (
    <Card 
      className={`p-4 hover-elevate active-elevate-2 transition-all cursor-pointer ${
        isFinished ? "opacity-60" : ""
      }`}
      data-testid={`card-match-${homeTeam}-${awayTeam}`}
    >
      <div className="space-y-3">
        <div className="flex items-center justify-between gap-2">
          <div className="flex-1 min-w-0">
            <div className="flex items-center justify-between gap-2">
              <span className="font-semibold truncate" data-testid={`text-home-team`}>
                {homeTeam}
              </span>
              {status !== "upcoming" && (
                <span 
                  className="text-3xl font-bold tabular-nums" 
                  data-testid={`text-home-score`}
                >
                  {homeScore}
                </span>
              )}
            </div>
            <div className="flex items-center justify-between gap-2 mt-2">
              <span className="font-semibold truncate" data-testid={`text-away-team`}>
                {awayTeam}
              </span>
              {status !== "upcoming" && (
                <span 
                  className="text-3xl font-bold tabular-nums" 
                  data-testid={`text-away-score`}
                >
                  {awayScore}
                </span>
              )}
            </div>
          </div>
        </div>

        <div className="flex items-center justify-between gap-2 flex-wrap">
          <div className="flex items-center gap-2">
            {isLive ? (
              <>
                <LiveIndicator />
                {minute && (
                  <span className="text-sm font-semibold" data-testid="text-minute">
                    {minute}'
                  </span>
                )}
              </>
            ) : isFinished ? (
              <Badge variant="secondary" data-testid="badge-finished">FT</Badge>
            ) : (
              <div className="flex flex-col" data-testid="text-datetime">
                <span className="text-sm font-medium">{time}</span>
                <span className="text-xs text-muted-foreground">{date}</span>
              </div>
            )}
          </div>
          <span className="text-sm text-muted-foreground truncate" data-testid="text-competition">
            {league} • {country}
          </span>
        </div>
      </div>
    </Card>
  );
}
