import { useState, useMemo } from "react";
import { Match } from "@shared/schema";
import { Input } from "@/components/ui/input";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Search, X, Users, Calendar } from "lucide-react";
import { MatchCard } from "./MatchCard";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";

interface FootballSearchProps {
  allMatches: Match[];
}

interface TeamInfo {
  name: string;
  teamId?: number;
  matches: Match[];
}

export function FootballSearch({ allMatches }: FootballSearchProps) {
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedTeam, setSelectedTeam] = useState<string | null>(null);
  const [showResults, setShowResults] = useState(false);

  // Extract unique teams from matches
  const teamsMap = useMemo(() => {
    const teams = new Map<string, TeamInfo>();
    
    allMatches.forEach((match) => {
      // Add home team
      if (!teams.has(match.homeTeam)) {
        teams.set(match.homeTeam, {
          name: match.homeTeam,
          matches: []
        });
      }
      teams.get(match.homeTeam)!.matches.push(match);

      // Add away team
      if (!teams.has(match.awayTeam)) {
        teams.set(match.awayTeam, {
          name: match.awayTeam,
          matches: []
        });
      }
      teams.get(match.awayTeam)!.matches.push(match);
    });

    return teams;
  }, [allMatches]);

  // Filter teams based on search query
  const searchResults = useMemo(() => {
    if (!searchQuery || !searchQuery.trim()) return [];
    
    const query = searchQuery.toLowerCase();
    return Array.from(teamsMap.entries())
      .filter(([teamName]) => teamName.toLowerCase().includes(query))
      .map(([teamName, info]) => ({ teamName, info }))
      .slice(0, 10); // Limit to 10 results
  }, [searchQuery, teamsMap]);

  const selectedTeamInfo = selectedTeam ? teamsMap.get(selectedTeam) : null;

  const handleTeamSelect = (teamName: string) => {
    setSelectedTeam(teamName);
    setSearchQuery("");
    setShowResults(false);
  };

  const handleClearSearch = () => {
    setSearchQuery("");
    setShowResults(false);
  };

  const handleCloseTeamView = () => {
    setSelectedTeam(null);
  };

  return (
    <div className="space-y-4">
      <div className="relative">
        <div className="flex items-center gap-2">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <Input
              placeholder="Search for a team..."
              value={searchQuery}
              onChange={(e) => {
                setSearchQuery(e.target.value);
                setShowResults(true);
              }}
              onFocus={() => setShowResults(true)}
              className="pl-10 pr-10"
              data-testid="input-search-team"
            />
            {searchQuery && (
              <Button
                variant="ghost"
                size="icon"
                onClick={handleClearSearch}
                className="absolute right-1 top-1/2 -translate-y-1/2 h-7 w-7"
                data-testid="button-clear-search"
              >
                <X className="h-4 w-4" />
              </Button>
            )}
          </div>
        </div>

        {/* Search Results Dropdown */}
        {showResults && searchResults.length > 0 && (
          <Card className="absolute z-10 w-full mt-2 max-h-[300px] overflow-y-auto" data-testid="card-search-results">
            <div className="p-2">
              {searchResults.map(({ teamName, info }) => (
                <Button
                  key={teamName}
                  variant="ghost"
                  className="w-full justify-start text-left hover-elevate"
                  onClick={() => handleTeamSelect(teamName)}
                  data-testid={`button-team-result-${teamName}`}
                >
                  <div className="flex-1">
                    <div className="font-medium">{teamName}</div>
                    <div className="text-sm text-muted-foreground">
                      {info.matches.length} matches
                    </div>
                  </div>
                </Button>
              ))}
            </div>
          </Card>
        )}
      </div>

      {/* Team Details Dialog */}
      <Dialog open={!!selectedTeam} onOpenChange={(open) => !open && handleCloseTeamView()}>
        <DialogContent className="max-w-4xl max-h-[80vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <Users className="h-5 w-5" />
              {selectedTeamInfo?.name}
            </DialogTitle>
          </DialogHeader>

          {selectedTeamInfo && (
            <div className="space-y-4 mt-4">
              <div className="flex items-center gap-2 text-muted-foreground">
                <Calendar className="h-4 w-4" />
                <span>{selectedTeamInfo.matches.length} matches</span>
              </div>

              <div>
                <h3 className="font-semibold mb-3" data-testid="text-team-matches-title">All Matches</h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                  {selectedTeamInfo.matches
                    .sort((a, b) => {
                      // Sort: live first, then upcoming, then finished
                      if (a.status === 'live' && b.status !== 'live') return -1;
                      if (a.status !== 'live' && b.status === 'live') return 1;
                      if (a.status === 'upcoming' && b.status !== 'upcoming') return -1;
                      if (a.status !== 'upcoming' && b.status === 'upcoming') return 1;
                      return new Date(b.date).getTime() - new Date(a.date).getTime();
                    })
                    .map((match) => (
                      <MatchCard key={match.id} {...match} />
                    ))}
                </div>
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}
