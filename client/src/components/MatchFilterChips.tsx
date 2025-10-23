import { Button } from "@/components/ui/button";

export type FilterType = "all" | "live" | "upcoming" | "finished";

interface MatchFilterChipsProps {
  activeFilter: FilterType;
  onFilterChange: (filter: FilterType) => void;
  counts?: {
    all: number;
    live: number;
    upcoming: number;
    finished: number;
  };
}

export function MatchFilterChips({ 
  activeFilter, 
  onFilterChange,
  counts 
}: MatchFilterChipsProps) {
  const filters: { value: FilterType; label: string }[] = [
    { value: "all", label: "All" },
    { value: "live", label: "Live" },
    { value: "upcoming", label: "Upcoming" },
    { value: "finished", label: "Finished" },
  ];

  return (
    <div className="flex gap-2 flex-wrap">
      {filters.map((filter) => (
        <Button
          key={filter.value}
          variant={activeFilter === filter.value ? "default" : "secondary"}
          size="sm"
          onClick={() => onFilterChange(filter.value)}
          className={activeFilter === filter.value ? "" : "hover-elevate active-elevate-2"}
          data-testid={`button-filter-${filter.value}`}
        >
          {filter.label}
          {counts && counts[filter.value] > 0 && (
            <span className="ml-1.5 text-xs opacity-80">
              {counts[filter.value]}
            </span>
          )}
        </Button>
      ))}
    </div>
  );
}
