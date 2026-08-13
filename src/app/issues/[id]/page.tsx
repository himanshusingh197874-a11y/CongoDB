"use client";

import { use } from "react";
import Link from "next/link";
import { useFetch } from "@/lib/useFetch";
import { LoadingState, ErrorState, EmptyState } from "@/components/StateViews";
import { SeverityBadge, StatusBadge } from "@/components/Badges";
import type { Issue, Project } from "@/types/graph";
import type { RankedExpert } from "@/lib/queries/experts";

interface ExpertDiscoveryResult {
  issue: Issue;
  project: Project;
  experts: RankedExpert[];
}

export default function IssueDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params);
  const { data, loading, error, retry } = useFetch<ExpertDiscoveryResult>(`/api/experts/issue/${id}`);

  if (loading) return <LoadingState />;
  if (error) return <ErrorState message={error} onRetry={retry} />;
  if (!data) return null;

  const { issue, project, experts } = data;

  return (
    <div className="space-y-6">
      <div>
        <div className="flex flex-wrap items-center gap-2">
          <h1 className="text-xl font-semibold text-gray-900">{issue.title}</h1>
          <StatusBadge status={issue.status} />
          <SeverityBadge severity={issue.severity} />
        </div>
        <p className="mt-1 text-sm text-gray-500">{issue.description}</p>
        <p className="mt-2 text-sm text-gray-500">
          On{" "}
          <Link href={`/projects/${project.id}`} className="font-medium text-gray-700 hover:underline">
            {project.name}
          </Link>{" "}
          &middot; reported {issue.reportedAt}
        </p>
      </div>

      <section>
        <h2 className="text-sm font-semibold text-gray-900">Relevant developers</h2>
        <p className="mt-1 text-xs text-gray-500">
          Ranked by proficiency in the technologies this project uses. Developers not currently staffed on{" "}
          {project.name} are flagged &mdash; they may still be worth pulling in.
        </p>

        {experts.length === 0 ? (
          <div className="mt-3">
            <EmptyState
              title="No developers found"
              description="Nobody on record knows the technologies used by this project."
            />
          </div>
        ) : (
          <div className="mt-3 divide-y divide-gray-200 rounded-lg border border-gray-200 bg-white">
            {experts.map((expert) => (
              <Link
                key={expert.id}
                href={`/developers/${expert.id}`}
                className="flex items-center justify-between gap-4 px-4 py-3 hover:bg-gray-50"
              >
                <div>
                  <p className="text-sm font-medium text-gray-900">{expert.name}</p>
                  <p className="text-xs text-gray-500">
                    {expert.role} &middot; knows {expert.matchedTechnologies.join(", ")}
                  </p>
                </div>
                <div className="flex items-center gap-2">
                  {!expert.onProject && (
                    <span className="rounded-full bg-yellow-50 px-2 py-0.5 text-xs font-medium text-yellow-800 ring-1 ring-inset ring-yellow-200">
                      not on project
                    </span>
                  )}
                  <span className="text-xs text-gray-400">score {expert.score}</span>
                </div>
              </Link>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
