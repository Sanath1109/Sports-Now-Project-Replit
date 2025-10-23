import { useState, useEffect } from "react";
import { useQuery } from "@tanstack/react-query";
import { Header } from "@/components/Header";
import { SportTab, SportType } from "@/components/SportTab";
import { MatchFilterChips, FilterType } from "@/components/MatchFilterChips";
import { MatchList } from "@/components/MatchList";
import { LeagueGroupedMatches } from "@/components/LeagueGroupedMatches";
import { StatsSection } from "@/components/StatsSection";
import { FootballSearch } from "@/components/FootballSearch";
import { Match } from "@shared/schema";
import { useToast } from "@/hooks/use-toast";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";

export default function Home() {
  const [activeSport, setActiveSport] = useState<SportType>("football");
  const [activeFilter, setActiveFilter] = useState<FilterType>("all");
  const { toast } = useToast();

  // Fetch all matches
  const { data: allMatches, isLoading, error, refetch } = useQuery<Record<SportType, Match[]>>({
    queryKey: ["/api/matches"],
    refetchInterval: 30000, // Auto-refresh every 30 seconds
  });

  useEffect(() => {
    if (error) {
      toast({
        title: "Error fetching matches",
        description: "Unable to load live scores. Please try again.",
        variant: "destructive",
      });
    }
  }, [error, toast]);

  const currentMatches = allMatches?.[activeSport] || [];
  
  const filteredMatches = currentMatches.filter((match) => {
    if (activeFilter === "all") return true;
    return match.status === activeFilter;
  });

  const counts = {
    all: currentMatches.length,
    live: currentMatches.filter((m) => m.status === "live").length,
    upcoming: currentMatches.filter((m) => m.status === "upcoming").length,
    finished: currentMatches.filter((m) => m.status === "finished").length,
  };

  const sportCounts = {
    football: allMatches?.football?.filter((m) => m.status === "live").length || 0,
    cricket: allMatches?.cricket?.filter((m) => m.status === "live").length || 0,
    basketball: allMatches?.basketball?.filter((m) => m.status === "live").length || 0,
    f1: allMatches?.f1?.filter((m) => m.status === "live").length || 0,
    tennis: allMatches?.tennis?.filter((m) => m.status === "live").length || 0,
    chess: allMatches?.chess?.filter((m) => m.status === "live").length || 0,
  };

  const totalLiveMatches = Object.values(sportCounts).reduce((a, b) => a + b, 0);

  if (isLoading) {
    return (
      <div className="min-h-screen bg-background">
        <Header />
        <main className="container mx-auto px-4 py-6">
          <div className="flex items-center justify-center py-16">
            <div className="text-center">
              <div className="inline-block h-8 w-8 animate-spin rounded-full border-4 border-solid border-primary border-r-transparent align-[-0.125em] motion-reduce:animate-[spin_1.5s_linear_infinite]" />
              <p className="mt-4 text-muted-foreground">Loading matches...</p>
            </div>
          </div>
        </main>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      <Header />
      
      <main className="container mx-auto px-4 py-6">
        <div className="space-y-6">
          <div className="flex items-center justify-between gap-4 flex-wrap">
            <div>
              <h2 className="text-3xl font-bold mb-1" data-testid="text-page-title">
                Live Scores
              </h2>
              <p className="text-sm text-muted-foreground" data-testid="text-live-count">
                {totalLiveMatches} {totalLiveMatches === 1 ? 'match' : 'matches'} live now
              </p>
            </div>
          </div>

          <div className="flex gap-2 overflow-x-auto pb-2 scrollbar-hide">
            <SportTab 
              sport="football" 
              active={activeSport === "football"}
              onClick={() => setActiveSport("football")}
              count={sportCounts.football}
            />
            <SportTab 
              sport="cricket" 
              active={activeSport === "cricket"}
              onClick={() => setActiveSport("cricket")}
              count={sportCounts.cricket}
            />
            <SportTab 
              sport="basketball" 
              active={activeSport === "basketball"}
              onClick={() => setActiveSport("basketball")}
              count={sportCounts.basketball}
            />
            <SportTab 
              sport="f1" 
              active={activeSport === "f1"}
              onClick={() => setActiveSport("f1")}
              count={sportCounts.f1}
            />
            <SportTab 
              sport="tennis" 
              active={activeSport === "tennis"}
              onClick={() => setActiveSport("tennis")}
              count={sportCounts.tennis}
            />
            <SportTab 
              sport="chess" 
              active={activeSport === "chess"}
              onClick={() => setActiveSport("chess")}
              count={sportCounts.chess}
            />
          </div>

          {activeSport === "football" ? (
            <Tabs defaultValue="matches" className="space-y-4">
              <TabsList data-testid="tabs-football">
                <TabsTrigger value="matches" data-testid="tab-matches">Matches</TabsTrigger>
                <TabsTrigger value="stats" data-testid="tab-stats">Top Scorers</TabsTrigger>
                <TabsTrigger value="search" data-testid="tab-search">Search Teams</TabsTrigger>
              </TabsList>

              <TabsContent value="matches" className="space-y-4">
                <MatchFilterChips 
                  activeFilter={activeFilter}
                  onFilterChange={setActiveFilter}
                  counts={counts}
                />
                <LeagueGroupedMatches 
                  matches={filteredMatches}
                  sportColor="bg-sport-football"
                  emptyMessage={`No ${activeFilter === "all" ? "" : activeFilter} matches found`}
                  emptySubmessage="Try selecting a different filter or sport"
                />
              </TabsContent>

              <TabsContent value="stats">
                <StatsSection />
              </TabsContent>

              <TabsContent value="search">
                <FootballSearch allMatches={currentMatches} />
              </TabsContent>
            </Tabs>
          ) : (
            <>
              <MatchFilterChips 
                activeFilter={activeFilter}
                onFilterChange={setActiveFilter}
                counts={counts}
              />
              <MatchList 
                matches={filteredMatches}
                emptyMessage={`No ${activeFilter === "all" ? "" : activeFilter} matches found`}
                emptySubmessage="Try selecting a different filter or sport"
              />
            </>
          )}
        </div>
      </main>
    </div>
  );
}
