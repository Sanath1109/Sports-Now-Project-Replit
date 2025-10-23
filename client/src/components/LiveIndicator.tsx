import { Badge } from "@/components/ui/badge";

export function LiveIndicator() {
  return (
    <Badge 
      className="bg-live text-white border-0 gap-1.5 px-2"
      data-testid="badge-live"
    >
      <span className="relative flex h-2 w-2">
        <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-white opacity-75"></span>
        <span className="relative inline-flex rounded-full h-2 w-2 bg-white"></span>
      </span>
      LIVE
    </Badge>
  );
}
