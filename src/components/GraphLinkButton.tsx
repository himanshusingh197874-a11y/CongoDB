import Link from "next/link";
import { Waypoints } from "lucide-react";

export function GraphLinkButton({ entityType, id }: { entityType: string; id: string }) {
  return (
    <Link
      href={`/graph/${entityType}/${id}`}
      className="flex items-center gap-1.5 rounded-lg border border-violet-200 bg-violet-50 px-3 py-1.5 text-sm font-medium text-violet-700 transition-colors hover:bg-violet-100"
    >
      <Waypoints className="h-3.5 w-3.5" />
      View graph
    </Link>
  );
}
