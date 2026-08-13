"use client";

import { use } from "react";
import Link from "next/link";
import { UserSearch } from "lucide-react";
import { useFetch } from "@/lib/useFetch";
import { LoadingState, ErrorState, EmptyState } from "@/components/StateViews";
import { SeverityBadge, StatusBadge } from "@/components/Badges";
import { Avatar } from "@/components/Avatar";
import { Breadcrumbs } from "@/components/Breadcrumbs";
import { GraphLinkButton } from "@/components/GraphLinkButton";
import { SectionHeader } from "@/components/SectionHeader";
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
        <Breadcrumbs
          items={[
            { label: "Explorer", href: "/explorer?type=issues" },
            { label: project.name, href: `/projects/${project.id}` },
            { label: issue.title },
          ]}
        />
        <div className="mt-2 flex items-start justify-between">
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <h1 className="font-heading text-xl font-semibold text-slate-900">{issue.title}</h1>
              <StatusBadge status={issue.status} />
              <SeverityBadge severity={issue.severity} />
            </div>
            <p className="mt-1 text-sm text-slate-500">{issue.description}</p>
            <p className="mt-2 text-sm text-slate-500">
              On{" "}
              <Link href={`/projects/${project.id}`} className="font-medium text-slate-700 hover:text-violet-700 hover:underline">
                {project.name}
              </Link>{" "}
              &middot; reported {issue.reportedAt}
            </p>
          </div>
          <GraphLinkButton entityType="Issue" id={issue.id} />
        </div>
      </div>

      <section>
        <SectionHeader icon={UserSearch}>Relevant developers</SectionHeader>
        <p className="mt-2 text-xs text-slate-500">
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
          <div className="mt-3 divide-y divide-slate-200 rounded-lg border border-slate-200 bg-white">
            {experts.map((expert, i) => (
              <Link
                key={expert.id}
                href={`/developers/${expert.id}`}
                className="flex items-center gap-3 px-4 py-3 transition-colors hover:bg-slate-50"
              >
                <Avatar name={expert.name} highlight={i === 0} />
                <div className="min-w-0 flex-1">
                  <p className="text-sm font-medium text-slate-900">{expert.name}</p>
                  <p className="truncate text-xs text-slate-500">
                    {expert.role} &middot; knows {expert.matchedTechnologies.join(", ")}
                  </p>
                </div>
                <div className="flex items-center gap-2">
                  {!expert.onProject && (
                    <span className="rounded bg-amber-50 px-2 py-0.5 text-xs font-medium text-amber-800 ring-1 ring-inset ring-amber-200">
                      not on project
                    </span>
                  )}
                  <span className="font-mono text-xs text-slate-400">score {expert.score}</span>
                </div>
              </Link>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
