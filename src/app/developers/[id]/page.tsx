"use client";

import { use } from "react";
import Link from "next/link";
import { Cpu, FolderKanban } from "lucide-react";
import { useFetch } from "@/lib/useFetch";
import { LoadingState, ErrorState, EmptyState } from "@/components/StateViews";
import { StatusBadge } from "@/components/Badges";
import { GraphLinkButton } from "@/components/GraphLinkButton";
import { Avatar } from "@/components/Avatar";
import { Breadcrumbs } from "@/components/Breadcrumbs";
import { SectionHeader } from "@/components/SectionHeader";
import { ProficiencyMeter } from "@/components/ProficiencyMeter";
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
      <div>
        <Breadcrumbs items={[{ label: "Explorer", href: "/explorer?type=developers" }, { label: developer.name }]} />
        <div className="mt-2 flex items-start justify-between">
          <div className="flex items-center gap-3">
            <Avatar name={developer.name} />
            <div>
              <h1 className="font-heading text-xl font-semibold text-slate-900">{developer.name}</h1>
              <p className="mt-0.5 text-sm text-slate-500">
                {developer.role} &middot; {developer.experienceYears} years experience
              </p>
            </div>
          </div>
          <GraphLinkButton entityType="Developer" id={developer.id} />
        </div>
      </div>

      <div className="grid gap-6 sm:grid-cols-2">
        <section>
          <SectionHeader icon={Cpu}>Technologies &amp; proficiency</SectionHeader>
          <div className="mt-3 divide-y divide-slate-200 rounded-lg border border-slate-200 bg-white">
            {technologies.length === 0 && (
              <div className="p-6">
                <EmptyState title="No technologies recorded" />
              </div>
            )}
            {technologies.map((t) => (
              <div key={t.id} className="flex items-center justify-between px-4 py-3">
                <div>
                  <p className="text-sm font-medium text-slate-900">{t.name}</p>
                  <p className="text-xs text-slate-500">{t.category}</p>
                </div>
                <div className="flex items-center gap-3">
                  <span className="font-mono text-xs text-slate-400">{t.yearsExperience} yrs</span>
                  <ProficiencyMeter proficiency={t.proficiency} />
                </div>
              </div>
            ))}
          </div>
        </section>

        <section>
          <SectionHeader icon={FolderKanban}>Project history</SectionHeader>
          <div className="mt-3 divide-y divide-slate-200 rounded-lg border border-slate-200 bg-white">
            {projects.length === 0 && (
              <div className="p-6">
                <EmptyState title="No projects recorded" />
              </div>
            )}
            {projects.map((p) => (
              <Link key={p.id} href={`/projects/${p.id}`} className="flex items-center justify-between px-4 py-3 transition-colors hover:bg-slate-50">
                <div>
                  <p className="text-sm font-medium text-slate-900">{p.name}</p>
                  <p className="text-xs text-slate-500">{p.role}</p>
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
