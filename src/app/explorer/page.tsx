"use client";

import { Suspense, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { Search } from "lucide-react";
import { useFetch } from "@/lib/useFetch";
import { useDebouncedValue } from "@/lib/useDebouncedValue";
import { LoadingState, ErrorState, EmptyState } from "@/components/StateViews";
import { SeverityBadge, StatusBadge } from "@/components/Badges";
import { Avatar } from "@/components/Avatar";
import { ENTITY_TYPES, entityDetailHref, type EntityKind } from "@/lib/entityTypes";
import type { Developer, Project, Technology } from "@/types/graph";
import type { IssueListItem } from "@/lib/queries/issues";

function isEntityKind(value: string | null): value is EntityKind {
  return ENTITY_TYPES.some((e) => e.key === value);
}

function ExplorerContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const typeParam = searchParams.get("type");
  // derived from the URL, not local state, so it stays in sync whether the
  // tab changes via the in-page tabs below or a sidebar "Browse" link
  const kind: EntityKind = isEntityKind(typeParam) ? typeParam : "developers";
  const [search, setSearch] = useState("");
  const debouncedSearch = useDebouncedValue(search, 250, kind);

  const url = `/api/${kind}${debouncedSearch ? `?search=${encodeURIComponent(debouncedSearch)}` : ""}`;
  const { data, loading, error, retry } = useFetch<Developer[] | Project[] | Technology[] | IssueListItem[]>(url);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-heading text-xl font-semibold text-slate-900">Explorer</h1>
        <p className="mt-1 text-sm text-slate-500">Browse developers, projects, technologies, and issues.</p>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-3">
        <div role="tablist" aria-label="Entity type" className="flex gap-1 rounded-lg bg-slate-100 p-1">
          {ENTITY_TYPES.map((tab) => {
            const Icon = tab.icon;
            const active = kind === tab.key;
            return (
              <button
                key={tab.key}
                role="tab"
                aria-selected={active}
                onClick={() => {
                  setSearch("");
                  router.push(`/explorer?type=${tab.key}`);
                }}
                className={`flex items-center gap-1.5 rounded px-3 py-1.5 text-sm font-medium transition-colors ${
                  active ? "bg-white text-slate-900 shadow-sm" : "text-slate-500 hover:text-slate-900"
                }`}
              >
                <Icon className={`h-3.5 w-3.5 ${active ? "text-violet-600" : "text-slate-400"}`} />
                {tab.label}
              </button>
            );
          })}
        </div>
        <div className="relative">
          <Search className="pointer-events-none absolute left-2.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder={`Search ${kind}...`}
            aria-label={`Search ${kind}`}
            className="w-64 rounded border border-slate-300 py-1.5 pl-8 pr-3 text-sm focus:border-violet-400 focus:outline-none focus:ring-1 focus:ring-violet-400"
          />
        </div>
      </div>

      {loading && <LoadingState />}
      {error && <ErrorState message={error} onRetry={retry} />}

      {data && data.length === 0 && (
        <EmptyState title="No results" description="Try a different search term." />
      )}

      {data && data.length > 0 && (
        <div className="divide-y divide-slate-200 rounded-lg border border-slate-200 bg-white">
          {kind === "developers" &&
            (data as Developer[]).map((d) => (
              <Link key={d.id} href={entityDetailHref(kind, d.id)} className="flex items-center gap-3 px-4 py-3 transition-colors hover:bg-slate-50">
                <Avatar name={d.name} />
                <div className="min-w-0 flex-1">
                  <p className="text-sm font-medium text-slate-900">{d.name}</p>
                  <p className="text-xs text-slate-500">{d.role}</p>
                </div>
                <span className="font-mono text-xs text-slate-400">{d.experienceYears} yrs</span>
              </Link>
            ))}

          {kind === "projects" &&
            (data as Project[]).map((p) => (
              <Link key={p.id} href={entityDetailHref(kind, p.id)} className="flex items-center justify-between px-4 py-3 transition-colors hover:bg-slate-50">
                <div>
                  <p className="text-sm font-medium text-slate-900">{p.name}</p>
                  <p className="text-xs text-slate-500">{p.description}</p>
                </div>
                <StatusBadge status={p.status} />
              </Link>
            ))}

          {kind === "technologies" &&
            (data as Technology[]).map((t) => (
              <Link key={t.id} href={entityDetailHref(kind, t.id)} className="flex items-center justify-between px-4 py-3 transition-colors hover:bg-slate-50">
                <p className="text-sm font-medium text-slate-900">{t.name}</p>
                <span className="font-mono text-xs text-slate-400">{t.category}</span>
              </Link>
            ))}

          {kind === "issues" &&
            (data as IssueListItem[]).map((i) => (
              <Link key={i.id} href={entityDetailHref(kind, i.id)} className="flex items-center justify-between gap-4 px-4 py-3 transition-colors hover:bg-slate-50">
                <div>
                  <p className="text-sm font-medium text-slate-900">{i.title}</p>
                  <p className="text-xs text-slate-500">{i.projectName}</p>
                </div>
                <div className="flex items-center gap-2">
                  <StatusBadge status={i.status} />
                  <SeverityBadge severity={i.severity} />
                </div>
              </Link>
            ))}
        </div>
      )}
    </div>
  );
}

export default function ExplorerPage() {
  return (
    <Suspense fallback={<LoadingState />}>
      <ExplorerContent />
    </Suspense>
  );
}
