"use client";

import { use } from "react";
import Link from "next/link";
import { Cpu, FolderGit2, Bug } from "lucide-react";
import { useFetch } from "@/lib/useFetch";
import { LoadingState, ErrorState, EmptyState } from "@/components/StateViews";
import { SeverityBadge, StatusBadge } from "@/components/Badges";
import { GraphLinkButton } from "@/components/GraphLinkButton";
import { Breadcrumbs } from "@/components/Breadcrumbs";
import { SectionHeader } from "@/components/SectionHeader";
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
      <div>
        <Breadcrumbs items={[{ label: "Explorer", href: "/explorer?type=projects" }, { label: project.name }]} />
        <div className="mt-2 flex items-start justify-between">
          <div>
            <div className="flex items-center gap-2">
              <h1 className="font-heading text-xl font-semibold text-slate-900">{project.name}</h1>
              <StatusBadge status={project.status} />
            </div>
            <p className="mt-1 text-sm text-slate-500">{project.description}</p>
          </div>
          <GraphLinkButton entityType="Project" id={project.id} />
        </div>
      </div>

      <div className="grid gap-6 sm:grid-cols-2">
        <section>
          <SectionHeader icon={Cpu}>Technologies</SectionHeader>
          <div className="mt-3 flex flex-wrap gap-2">
            {technologies.length === 0 && <EmptyState title="No technologies recorded" />}
            {technologies.map((t) => (
              <Link
                key={t.id}
                href={`/impact/${t.id}`}
                className="rounded bg-violet-50 px-2.5 py-1 font-mono text-xs text-violet-700 transition-colors hover:bg-violet-100"
              >
                {t.name}
              </Link>
            ))}
          </div>
        </section>

        <section>
          <SectionHeader icon={FolderGit2}>Repositories</SectionHeader>
          <div className="mt-3 divide-y divide-slate-200 rounded-lg border border-slate-200 bg-white">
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
                className="flex items-center justify-between px-4 py-3 transition-colors hover:bg-slate-50"
              >
                <p className="font-mono text-sm font-medium text-slate-900">{r.name}</p>
                <span className="text-xs text-slate-400">{r.language}</span>
              </a>
            ))}
          </div>
        </section>
      </div>

      <section>
        <SectionHeader icon={Bug}>Issues</SectionHeader>
        <div className="mt-3 divide-y divide-slate-200 rounded-lg border border-slate-200 bg-white">
          {issues.length === 0 && (
            <div className="p-6">
              <EmptyState title="No issues recorded" />
            </div>
          )}
          {issues.map((i) => (
            <Link key={i.id} href={`/issues/${i.id}`} className="flex items-center justify-between gap-4 px-4 py-3 transition-colors hover:bg-slate-50">
              <div>
                <p className="text-sm font-medium text-slate-900">{i.title}</p>
                <p className="text-xs text-slate-500">reported {i.reportedAt}</p>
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
