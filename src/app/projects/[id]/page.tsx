"use client";

import { use } from "react";
import Link from "next/link";
import { useFetch } from "@/lib/useFetch";
import { LoadingState, ErrorState, EmptyState } from "@/components/StateViews";
import { SeverityBadge, StatusBadge } from "@/components/Badges";
import type { Issue, Project, Repository, Technology } from "@/types/graph";

interface ProjectDetail {
  project: Project;
  technologies: Technology[];
  repositories: Repository[];
  issues: Issue[];
}

export default function ProjectDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params);
  const { data, loading, error, retry } = useFetch<ProjectDetail>(`/api/projects/${id}`);

  if (loading) return <LoadingState />;
  if (error) return <ErrorState message={error} onRetry={retry} />;
  if (!data) return null;

  const { project, technologies, repositories, issues } = data;

  return (
    <div className="space-y-6">
      <div className="flex items-start justify-between">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-xl font-semibold text-gray-900">{project.name}</h1>
            <StatusBadge status={project.status} />
          </div>
          <p className="mt-1 text-sm text-gray-500">{project.description}</p>
        </div>
        <Link
          href={`/graph/Project/${project.id}`}
          className="rounded-md border border-gray-300 px-3 py-1.5 text-sm text-gray-700 hover:bg-gray-50"
        >
          View graph
        </Link>
      </div>

      <div className="grid gap-6 sm:grid-cols-2">
        <section>
          <h2 className="text-sm font-semibold text-gray-900">Technologies</h2>
          <div className="mt-3 flex flex-wrap gap-2">
            {technologies.length === 0 && <EmptyState title="No technologies recorded" />}
            {technologies.map((t) => (
              <Link
                key={t.id}
                href={`/impact/${t.id}`}
                className="rounded-full border border-gray-300 bg-white px-3 py-1 text-xs text-gray-700 hover:bg-gray-50"
              >
                {t.name}
              </Link>
            ))}
          </div>
        </section>

        <section>
          <h2 className="text-sm font-semibold text-gray-900">Repositories</h2>
          <div className="mt-3 divide-y divide-gray-200 rounded-lg border border-gray-200 bg-white">
            {repositories.length === 0 && (
              <div className="p-6">
                <EmptyState title="No repositories recorded" />
              </div>
            )}
            {repositories.map((r) => (
              <a
                key={r.id}
                href={r.url}
                target="_blank"
                rel="noreferrer"
                className="flex items-center justify-between px-4 py-3 hover:bg-gray-50"
              >
                <p className="text-sm font-medium text-gray-900">{r.name}</p>
                <span className="text-xs text-gray-400">{r.language}</span>
              </a>
            ))}
          </div>
        </section>
      </div>

      <section>
        <h2 className="text-sm font-semibold text-gray-900">Issues</h2>
        <div className="mt-3 divide-y divide-gray-200 rounded-lg border border-gray-200 bg-white">
          {issues.length === 0 && (
            <div className="p-6">
              <EmptyState title="No issues recorded" />
            </div>
          )}
          {issues.map((i) => (
            <Link key={i.id} href={`/issues/${i.id}`} className="flex items-center justify-between gap-4 px-4 py-3 hover:bg-gray-50">
              <div>
                <p className="text-sm font-medium text-gray-900">{i.title}</p>
                <p className="text-xs text-gray-500">reported {i.reportedAt}</p>
              </div>
              <div className="flex items-center gap-2">
                <StatusBadge status={i.status} />
                <SeverityBadge severity={i.severity} />
              </div>
            </Link>
          ))}
        </div>
      </section>
    </div>
  );
}
