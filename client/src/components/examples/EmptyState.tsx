import { EmptyState } from "../EmptyState";

export default function EmptyStateExample() {
  return (
    <EmptyState 
      message="No live matches right now"
      submessage="Check back later or explore upcoming fixtures in other sports"
    />
  );
}
