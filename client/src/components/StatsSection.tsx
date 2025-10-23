import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { TopScorersResponse } from "@shared/schema";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Card } from "@/components/ui/card";
import { Trophy, Target } from "lucide-react";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";

const COMPETITIONS = [
  { code: 'PL', name: 'Premier League' },
  { code: 'PD', name: 'La Liga' },
  { code: 'BL1', name: 'Bundesliga' },
  { code: 'SA', name: 'Serie A' },
  { code: 'FL1', name: 'Ligue 1' },
  { code: 'CL', name: 'Champions League' },
];

export function StatsSection() {
  const [selectedCompetition, setSelectedCompetition] = useState('PL');

  const { data: scorersData, isLoading, error } = useQuery<TopScorersResponse>({
    queryKey: [`/api/football/scorers/${selectedCompetition}`],
    enabled: !!selectedCompetition,
  });

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <Trophy className="h-5 w-5 text-primary" data-testid="icon-trophy" />
          <h2 className="text-xl font-semibold" data-testid="text-stats-title">Top Scorers</h2>
        </div>
        <Select value={selectedCompetition} onValueChange={setSelectedCompetition}>
          <SelectTrigger className="w-[200px]" data-testid="select-competition">
            <SelectValue placeholder="Select league" />
          </SelectTrigger>
          <SelectContent>
            {COMPETITIONS.map((comp) => (
              <SelectItem 
                key={comp.code} 
                value={comp.code}
                data-testid={`select-option-${comp.code}`}
              >
                {comp.name}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      {error ? (
        <Card className="p-8">
          <div className="text-center text-muted-foreground" data-testid="text-error">
            <Trophy className="h-12 w-12 mx-auto mb-2 opacity-20" />
            <p>Failed to load top scorers</p>
            <p className="text-sm mt-1">Please try again later</p>
          </div>
        </Card>
      ) : isLoading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
          {[1, 2, 3].map((i) => (
            <Card key={i} className="p-4 animate-pulse" data-testid={`skeleton-scorer-${i}`}>
              <div className="h-16 bg-muted rounded" />
            </Card>
          ))}
        </div>
      ) : scorersData && scorersData.scorers.length > 0 ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
          {scorersData.scorers.map((scorer, index) => (
            <Card 
              key={scorer.player.id} 
              className="p-4 hover-elevate"
              data-testid={`card-scorer-${scorer.player.id}`}
            >
              <div className="flex items-start gap-3">
                <div className="flex-shrink-0">
                  <Avatar className="h-12 w-12">
                    <AvatarFallback className="bg-primary/10 text-primary">
                      {index + 1}
                    </AvatarFallback>
                  </Avatar>
                </div>
                <div className="flex-1 min-w-0">
                  <h3 className="font-semibold truncate" data-testid={`text-player-name-${scorer.player.id}`}>
                    {scorer.player.name}
                  </h3>
                  <p className="text-sm text-muted-foreground truncate" data-testid={`text-team-name-${scorer.player.id}`}>
                    {scorer.team.name}
                  </p>
                  <div className="flex items-center gap-3 mt-2 text-sm">
                    <div className="flex items-center gap-1">
                      <Target className="h-3.5 w-3.5" />
                      <span className="font-semibold" data-testid={`text-goals-${scorer.player.id}`}>
                        {scorer.goals} goals
                      </span>
                    </div>
                    {scorer.assists !== undefined && scorer.assists > 0 && (
                      <div className="text-muted-foreground" data-testid={`text-assists-${scorer.player.id}`}>
                        {scorer.assists} assists
                      </div>
                    )}
                  </div>
                </div>
              </div>
            </Card>
          ))}
        </div>
      ) : (
        <Card className="p-8">
          <div className="text-center text-muted-foreground" data-testid="text-no-scorers">
            <Trophy className="h-12 w-12 mx-auto mb-2 opacity-20" />
            <p>No top scorer data available for this competition</p>
          </div>
        </Card>
      )}
    </div>
  );
}
