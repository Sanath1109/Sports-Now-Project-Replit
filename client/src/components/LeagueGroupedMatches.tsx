import { useMemo, useState } from "react";
import { Match } from "@shared/schema";
import { MatchCard } from "./MatchCard";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";

interface LeagueGroupedMatchesProps {
  matches: Match[];
  sportColor?: string;
  emptyMessage?: string;
  emptySubmessage?: string;
}

export function LeagueGroupedMatches({ 
  matches, 
  sportColor = "bg-primary",
  emptyMessage = "No matches found",
  emptySubmessage
}: LeagueGroupedMatchesProps) {
  const [expandedLeagues, setExpandedLeagues] = useState<Set<string>>(new Set());

  const matchesByLeague = useMemo(() => {
    const grouped = new Map<string, Match[]>();

    matches.forEach((match) => {
      const leagueKey = `${match.league}|${match.country}`;
      if (!grouped.has(leagueKey)) {
        grouped.set(leagueKey, []);
      }
      grouped.get(leagueKey)!.push(match);
    });

    const sortedLeagues = Array.from(grouped.entries())
      .map(([key, matches]) => {
        const [league, country] = key.split('|');
        const liveCount = matches.filter(m => m.status === 'live').length;
        
        // Sort matches: live first, then upcoming by date, then finished
        const sortedMatches = [...matches].sort((a, b) => {
          if (a.status === 'live' && b.status !== 'live') return -1;
          if (a.status !== 'live' && b.status === 'live') return 1;
          if (a.status === 'upcoming' && b.status === 'upcoming') {
            return new Date(a.date).getTime() - new Date(b.date).getTime();
          }
          return 0;
        });

        // Get exactly 5 upcoming matches (not including live)
        const upcomingMatches = sortedMatches.filter(m => m.status === 'upcoming');
        const next5Upcoming = upcomingMatches.slice(0, 5);

        return { 
          league, 
          country, 
          matches: sortedMatches,
          displayMatches: next5Upcoming,
          liveCount,
          totalCount: matches.length
        };
      })
      .sort((a, b) => {
        if (a.liveCount !== b.liveCount) return b.liveCount - a.liveCount;
        return a.league.localeCompare(b.league);
      });

    return sortedLeagues;
  }, [matches]);

  const toggleLeague = (leagueKey: string) => {
    setExpandedLeagues(prev => {
      const newSet = new Set(prev);
      if (newSet.has(leagueKey)) {
        newSet.delete(leagueKey);
      } else {
        newSet.add(leagueKey);
      }
      return newSet;
    });
  };

  if (matchesByLeague.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center py-16 text-center">
        <p className="text-lg text-muted-foreground">
          {emptyMessage}
        </p>
        {emptySubmessage && (
          <p className="text-sm text-muted-foreground mt-2">
            {emptySubmessage}
          </p>
        )}
      </div>
    );
  }

  return (
    <Accordion
      type="multiple"
      defaultValue={matchesByLeague.map((_, i) => `league-${i}`)}
      className="space-y-4"
    >
      {matchesByLeague.map(({ league, country, matches, displayMatches, liveCount, totalCount }, index) => {
        const leagueKey = `${league}|${country}`;
        const isExpanded = expandedLeagues.has(leagueKey);
        const matchesToShow = isExpanded ? matches : displayMatches;
        const hasMore = matches.length > displayMatches.length;

        return (
          <AccordionItem
            key={`${league}-${country}`}
            value={`league-${index}`}
            className="border rounded-md bg-card"
            data-testid={`accordion-league-${league}`}
          >
            <AccordionTrigger
              className="px-4 py-3 hover:no-underline hover-elevate"
              data-testid={`button-toggle-${league}`}
            >
              <div className="flex items-center justify-between w-full gap-4">
                <div className="flex items-center gap-3">
                  <span className="font-semibold text-lg" data-testid={`text-league-${league}`}>
                    {league}
                  </span>
                  <span className="text-sm text-muted-foreground">
                    {country}
                  </span>
                </div>
                <div className="flex items-center gap-2">
                  {liveCount > 0 && (
                    <Badge variant="default" className={sportColor} data-testid={`badge-live-count-${league}`}>
                      {liveCount} LIVE
                    </Badge>
                  )}
                  <Badge variant="secondary" data-testid={`badge-match-count-${league}`}>
                    {totalCount}
                  </Badge>
                </div>
              </div>
            </AccordionTrigger>
            <AccordionContent className="px-4 pb-4 pt-2">
              <div className="space-y-3">
                <div className="grid gap-3 grid-cols-1 md:grid-cols-2 lg:grid-cols-3">
                  {matchesToShow.map((match) => (
                    <MatchCard
                      key={match.id}
                      homeTeam={match.homeTeam}
                      awayTeam={match.awayTeam}
                      homeScore={match.homeScore}
                      awayScore={match.awayScore}
                      status={match.status}
                      time={match.time}
                      date={match.date}
                      league={match.league}
                      country={match.country}
                      sport={match.sport}
                      minute={match.minute}
                    />
                  ))}
                </div>
                {hasMore && (
                  <div className="flex justify-center pt-2">
                    <Button
                      variant="outline"
                      onClick={(e) => {
                        e.stopPropagation();
                        toggleLeague(leagueKey);
                      }}
                      data-testid={`button-toggle-all-${league}`}
                    >
                      {isExpanded ? 'Show Less' : `See All ${totalCount} Matches`}
                    </Button>
                  </div>
                )}
              </div>
            </AccordionContent>
          </AccordionItem>
        );
      })}
    </Accordion>
  );
}
