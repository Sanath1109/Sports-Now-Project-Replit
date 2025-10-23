import { MatchCard } from "./MatchCard";
import { EmptyState } from "./EmptyState";
import { Match } from "@shared/schema";

interface MatchListProps {
  matches: Match[];
  emptyMessage?: string;
  emptySubmessage?: string;
}

export function MatchList({ 
  matches, 
  emptyMessage = "No matches found",
  emptySubmessage 
}: MatchListProps) {
  if (matches.length === 0) {
    return <EmptyState message={emptyMessage} submessage={emptySubmessage} />;
  }

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
      {matches.map((match, index) => (
        <MatchCard key={index} {...match} />
      ))}
    </div>
  );
}
