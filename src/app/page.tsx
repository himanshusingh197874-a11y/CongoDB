"use client";

import Link from "next/link";
import { useFetch } from "@/lib/useFetch";
import { LoadingState, ErrorState, EmptyState } from "@/components/StateViews";
import { SeverityBadge } from "@/components/Badges";
import type { DashboardStats } from "@/lib/queries/stats";

const TILES: { key: keyof DashboardStats; label: string }[] = [
  { key: "developerCount", label: "Developers" },
  { key: "projectCount", label: "Projects" },
  { key: "technologyCount", label: "Technologies" },
  { key: "repositoryCount", label: "Repositories" },
  { key: "openIssueCount", label: "Open issues" },
];

export default function DashboardPage() {
  const { data, loading, error, retry } = useFetch<DashboardStats>("/api/stats");

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-xl font-semibold text-gray-900">Dashboard</h1>
        <p className="mt-1 text-sm text-gray-500">
          A snapshot of the org&apos;s projects, technologies, and open work.
        </p>
      </div>

      {loading && <LoadingState />}
      {error && <ErrorState message={error} onRetry={retry} />}

      {data && (
        <>
          <div className="grid grid-cols-2 gap-4 sm:grid-cols-5">
            {TILES.map((tile) => (
              <div key={tile.key} className="rounded-lg border border-gray-200 bg-white p-4">
                <p className="text-2xl font-semibold text-gray-900">{data[tile.key] as number}</p>
                <p className="mt-1 text-xs text-gray-500">{tile.label}</p>
              </div>
            ))}
          </div>

          <div>
            <h2 className="text-sm font-semibold text-gray-900">High-priority open issues</h2>
            <div className="mt-3 divide-y divide-gray-200 rounded-lg border border-gray-200 bg-white">
              {data.criticalOpenIssues.length === 0 && (
                <div className="p-6">
                  <EmptyState title="No high-priority issues right now" />
                </div>
              )}
              {data.criticalOpenIssues.map((issue) => (
                <Link
                  key={issue.id}
                  href={`/issues/${issue.id}`}
                  className="flex items-center justify-between gap-4 px-4 py-3 hover:bg-gray-50"
                >
                  <div>
                    <p className="text-sm font-medium text-gray-900">{issue.title}</p>
                    <p className="text-xs text-gray-500">{issue.projectName}</p>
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
