import { MatchFilterChips } from "../MatchFilterChips";
import { useState } from "react";

export default function MatchFilterChipsExample() {
  const [filter, setFilter] = useState<"all" | "live" | "upcoming" | "finished">("all");

  return (
    <MatchFilterChips 
      activeFilter={filter}
      onFilterChange={setFilter}
      counts={{ all: 20, live: 5, upcoming: 8, finished: 7 }}
    />
  );
}
