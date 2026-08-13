const SEVERITY_STYLES: Record<string, string> = {
  LOW: "bg-slate-100 text-slate-700",
  MEDIUM: "bg-amber-100 text-amber-800",
  HIGH: "bg-orange-100 text-orange-800",
  CRITICAL: "bg-red-100 text-red-800",
};

export function SeverityBadge({ severity }: { severity: string }) {
  return (
    <span className={`rounded px-2 py-0.5 text-xs font-medium ${SEVERITY_STYLES[severity] ?? "bg-gray-100 text-gray-700"}`}>
      {severity}
    </span>
  );
}

const STATUS_STYLES: Record<string, string> = {
  OPEN: "bg-red-50 text-red-700 ring-1 ring-inset ring-red-200",
  IN_PROGRESS: "bg-violet-50 text-violet-700 ring-1 ring-inset ring-violet-200",
  RESOLVED: "bg-slate-100 text-slate-600 ring-1 ring-inset ring-slate-200",
  ACTIVE: "bg-violet-50 text-violet-700 ring-1 ring-inset ring-violet-200",
  MAINTENANCE: "bg-amber-50 text-amber-700 ring-1 ring-inset ring-amber-200",
  ARCHIVED: "bg-gray-100 text-gray-600 ring-1 ring-inset ring-gray-200",
};

export function StatusBadge({ status }: { status: string }) {
  return (
    <span className={`rounded px-2 py-0.5 text-xs font-medium ${STATUS_STYLES[status] ?? "bg-gray-100 text-gray-700"}`}>
      {status.replace("_", " ")}
    </span>
  );
}
