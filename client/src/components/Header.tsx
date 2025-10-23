import { ThemeToggle } from "./ThemeToggle";
import { Trophy } from "lucide-react";

export function Header() {
  return (
    <header className="sticky top-0 z-50 border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
      <div className="container mx-auto px-4">
        <div className="flex h-16 items-center justify-between">
          <div className="flex items-center gap-3">
            <Trophy className="h-7 w-7 text-primary" data-testid="icon-logo" />
            <h1 className="text-2xl font-bold" data-testid="text-app-title">
              Score Now
            </h1>
          </div>
          
          <ThemeToggle />
        </div>
      </div>
    </header>
  );
}
