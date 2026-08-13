"use client";

import Link from "next/link";
import { Users, FolderKanban, Cpu, FolderGit2, CircleAlert, Flame } from "lucide-react";
import { useFetch } from "@/lib/useFetch";
import { LoadingState, ErrorState, EmptyState } from "@/components/StateViews";
import { SeverityBadge } from "@/components/Badges";
import { SectionHeader } from "@/components/SectionHeader";
import type { DashboardStats } from "@/lib/queries/stats";

const TILES: { key: keyof DashboardStats; label: string; icon: typeof Users }[] = [
  { key: "developerCount", label: "Developers", icon: Users },
  { key: "projectCount", label: "Projects", icon: FolderKanban },
  { key: "technologyCount", label: "Technologies", icon: Cpu },
  { key: "repositoryCount", label: "Repositories", icon: FolderGit2 },
  { key: "openIssueCount", label: "Open issues", icon: CircleAlert },
];

export default function DashboardPage() {
  const { data, loading, error, retry } = useFetch<DashboardStats>("/api/stats");

  return (
    <div className="space-y-8">
      <div>
        <h1 className="font-heading text-xl font-semibold text-slate-900">Dashboard</h1>
        <p className="mt-1 text-sm text-slate-500">
          A snapshot of the org&apos;s projects, technologies, and open work.
        </p>
      </div>

      {loading && <LoadingState />}
      {error && <ErrorState message={error} onRetry={retry} />}

      {data && (
        <>
          <div className="grid grid-cols-2 gap-4 sm:grid-cols-5">
            {TILES.map((tile) => {
              const Icon = tile.icon;
              return (
                <div
                  key={tile.key}
                  className="rounded-lg border border-slate-200 bg-white p-4"
                >
                  <div className="flex h-8 w-8 items-center justify-center rounded bg-violet-50">
                    <Icon className="h-4 w-4 text-violet-600" />
                  </div>
                  <p className="mt-3 font-mono text-2xl font-semibold text-slate-900">{data[tile.key] as number}</p>
                  <p className="mt-0.5 text-xs text-slate-500">{tile.label}</p>
                </div>
              );
            })}
          </div>

          <div>
            <SectionHeader icon={Flame}>High-priority open issues</SectionHeader>
            <div className="mt-3 divide-y divide-slate-200 rounded-lg border border-slate-200 bg-white">
              {data.criticalOpenIssues.length === 0 && (
                <div className="p-6">
                  <EmptyState title="No high-priority issues right now" />
                </div>
              )}
              {data.criticalOpenIssues.map((issue) => (
                <Link
                  key={issue.id}
                  href={`/issues/${issue.id}`}
                  className="flex items-center justify-between gap-4 px-4 py-3 transition-colors hover:bg-slate-50"
                >
                  <div>
                    <p className="text-sm font-medium text-slate-900">{issue.title}</p>
                    <p className="text-xs text-slate-500">{issue.projectName}</p>
                  </div>
                  <SeverityBadge severity={issue.severity} />
                </Link>
              ))}
            </div>
          </div>
        </>
      )}
    </div>
  );
}
