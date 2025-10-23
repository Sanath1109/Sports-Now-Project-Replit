import { Calendar, Frown } from "lucide-react";

interface EmptyStateProps {
  message: string;
  submessage?: string;
}

export function EmptyState({ message, submessage }: EmptyStateProps) {
  return (
    <div className="flex flex-col items-center justify-center py-16 px-4 text-center">
      <div className="rounded-full bg-muted p-6 mb-4">
        <Frown className="h-12 w-12 text-muted-foreground" />
      </div>
      <h3 className="text-lg font-semibold mb-2" data-testid="text-empty-message">
        {message}
      </h3>
      {submessage && (
        <p className="text-sm text-muted-foreground max-w-md" data-testid="text-empty-submessage">
          {submessage}
        </p>
      )}
    </div>
  );
}
