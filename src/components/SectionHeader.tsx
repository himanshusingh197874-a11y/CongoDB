import type { LucideIcon } from "lucide-react";

export function SectionHeader({ icon: Icon, children }: { icon: LucideIcon; children: React.ReactNode }) {
  return (
    <div className="flex items-center gap-2 border-b border-slate-200 pb-2">
      <Icon className="h-3.5 w-3.5 text-slate-400" />
      <h2 className="text-xs font-bold uppercase tracking-wide text-slate-500">{children}</h2>
    </div>
  );
}
