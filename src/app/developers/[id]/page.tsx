"use client";

import { use } from "react";
import Link from "next/link";
import { useFetch } from "@/lib/useFetch";
import { LoadingState, ErrorState, EmptyState } from "@/components/StateViews";
import { StatusBadge } from "@/components/Badges";
import type { Developer, KnownTechnology, WorkedOnProject } from "@/types/graph";

interface DeveloperDetail {
  developer: Developer;
  technologies: KnownTechnology[];
  projects: WorkedOnProject[];
}

export default function DeveloperDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params);
  const { data, loading, error, retry } = useFetch<DeveloperDetail>(`/api/developers/${id}`);

  if (loading) return <LoadingState />;
  if (error) return <ErrorState message={error} onRetry={retry} />;
  if (!data) return null;

  const { developer, technologies, projects } = data;

  return (
    <div className="space-y-6">
      <div className="flex items-start justify-between">
        <div>
          <h1 className="text-xl font-semibold text-gray-900">{developer.name}</h1>
          <p className="mt-1 text-sm text-gray-500">
            {developer.role} &middot; {developer.experienceYears} years experience
          </p>
        </div>
        <Link
          href={`/graph/Developer/${developer.id}`}
          className="rounded-md border border-gray-300 px-3 py-1.5 text-sm text-gray-700 hover:bg-gray-50"
        >
          View graph
        </Link>
      </div>

      <div className="grid gap-6 sm:grid-cols-2">
        <section>
          <h2 className="text-sm font-semibold text-gray-900">Known technologies</h2>
          <div className="mt-3 divide-y divide-gray-200 rounded-lg border border-gray-200 bg-white">
            {technologies.length === 0 && (
              <div className="p-6">
                <EmptyState title="No technologies recorded" />
              </div>
            )}
            {technologies.map((t) => (
              <div key={t.id} className="flex items-center justify-between px-4 py-3">
                <div>
                  <p className="text-sm font-medium text-gray-900">{t.name}</p>
                  <p className="text-xs text-gray-500">{t.category}</p>
                </div>
                <span className="text-xs text-gray-400">
                  proficiency {t.proficiency}/5 &middot; {t.yearsExperience} yrs
                </span>
              </div>
            ))}
          </div>
        </section>

        <section>
          <h2 className="text-sm font-semibold text-gray-900">Projects</h2>
          <div className="mt-3 divide-y divide-gray-200 rounded-lg border border-gray-200 bg-white">
            {projects.length === 0 && (
              <div className="p-6">
                <EmptyState title="No projects recorded" />
              </div>
            )}
            {projects.map((p) => (
              <Link key={p.id} href={`/projects/${p.id}`} className="flex items-center justify-between px-4 py-3 hover:bg-gray-50">
                <div>
                  <p className="text-sm font-medium text-gray-900">{p.name}</p>
                  <p className="text-xs text-gray-500">{p.role}</p>
                </div>
                {p.current && <StatusBadge status="ACTIVE" />}
              </Link>
            ))}
          </div>
        </section>
      </div>
    </div>
  );
}
