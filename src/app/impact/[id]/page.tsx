"use client";

import { use } from "react";
import Link from "next/link";
import { useFetch } from "@/lib/useFetch";
import { LoadingState, ErrorState, EmptyState } from "@/components/StateViews";
import { SeverityBadge } from "@/components/Badges";
import type { TechnologyImpact } from "@/lib/queries/impact";

export default function ImpactPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params);
  const { data, loading, error, retry } = useFetch<TechnologyImpact>(`/api/impact/technology/${id}`);

  if (loading) return <LoadingState />;
  if (error) return <ErrorState message={error} onRetry={retry} />;
  if (!data) return null;

  const { technology, projects } = data;

  return (
    <div className="space-y-6">
      <div className="flex items-start justify-between">
        <div>
          <h1 className="text-xl font-semibold text-gray-900">{technology.name}</h1>
          <p className="mt-1 text-sm text-gray-500">{technology.category} &middot; impact analysis</p>
        </div>
        <Link
          href={`/graph/Technology/${technology.id}`}
          className="rounded-md border border-gray-300 px-3 py-1.5 text-sm text-gray-700 hover:bg-gray-50"
        >
          View graph
        </Link>
      </div>

      {projects.length === 0 ? (
        <EmptyState
          title="No projects depend on this technology"
          description="Nothing would be affected if this technology changed or was removed."
        />
      ) : (
        <div className="space-y-4">
          {projects.map(({ project, repositories, openIssues }) => (
            <div key={project.id} className="rounded-lg border border-gray-200 bg-white p-4">
              <div className="flex items-center justify-between">
                <Link href={`/projects/${project.id}`} className="text-sm font-semibold text-gray-900 hover:underline">
                  {project.name}
                </Link>
                <span className="text-xs text-gray-400">
                  {repositories.length} repositor{repositories.length === 1 ? "y" : "ies"}
                </span>
              </div>

              {repositories.length > 0 && (
                <div className="mt-2 flex flex-wrap gap-2">
                  {repositories.map((r) => (
                    <span key={r.id} className="rounded-full border border-gray-200 px-2 py-0.5 text-xs text-gray-600">
                      {r.name}
                    </span>
                  ))}
                </div>
              )}

              {openIssues.length > 0 && (
                <div className="mt-3 space-y-1 border-t border-gray-100 pt-3">
                  {openIssues.map((i) => (
                    <Link
                      key={i.id}
                      href={`/issues/${i.id}`}
                      className="flex items-center justify-between rounded px-2 py-1 hover:bg-gray-50"
                    >
                      <span className="text-sm text-gray-700">{i.title}</span>
                      <SeverityBadge severity={i.severity} />
                    </Link>
                  ))}
                </div>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
