import { Button } from "@/components/ui/button";
import { 
  Activity, 
  Trophy, 
  Dumbbell, 
  Car, 
  CircleDot, 
  Crown 
} from "lucide-react";

export type SportType = "football" | "cricket" | "basketball" | "f1" | "tennis" | "chess";

interface SportTabProps {
  sport: SportType;
  active: boolean;
  onClick: () => void;
  count?: number;
}

const sportConfig = {
  football: { icon: Activity, label: "Football", color: "text-sport-football" },
  cricket: { icon: Trophy, label: "Cricket", color: "text-sport-cricket" },
  basketball: { icon: Dumbbell, label: "Basketball", color: "text-sport-basketball" },
  f1: { icon: Car, label: "F1", color: "text-sport-f1" },
  tennis: { icon: CircleDot, label: "Tennis", color: "text-sport-tennis" },
  chess: { icon: Crown, label: "Chess", color: "text-sport-chess" },
};

export function SportTab({ sport, active, onClick, count }: SportTabProps) {
  const config = sportConfig[sport];
  const Icon = config.icon;

  return (
    <Button
      variant={active ? "default" : "ghost"}
      onClick={onClick}
      className={`gap-2 ${active ? "" : "hover-elevate active-elevate-2"}`}
      data-testid={`button-sport-${sport}`}
    >
      <Icon className={`h-5 w-5 ${active ? "" : config.color}`} />
      <span>{config.label}</span>
      {count !== undefined && count > 0 && (
        <span className="text-xs opacity-80" data-testid={`text-count-${sport}`}>
          ({count})
        </span>
      )}
    </Button>
  );
}
