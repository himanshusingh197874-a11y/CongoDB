"use client";

import { useState } from "react";
import Link from "next/link";
import { useFetch } from "@/lib/useFetch";
import { useDebouncedValue } from "@/lib/useDebouncedValue";
import { LoadingState, ErrorState, EmptyState } from "@/components/StateViews";
import { SeverityBadge, StatusBadge } from "@/components/Badges";
import type { Developer, Project, Technology } from "@/types/graph";
import type { IssueListItem } from "@/lib/queries/issues";

type EntityKind = "developers" | "projects" | "technologies" | "issues";

const TABS: { key: EntityKind; label: string }[] = [
  { key: "developers", label: "Developers" },
  { key: "projects", label: "Projects" },
  { key: "technologies", label: "Technologies" },
  { key: "issues", label: "Issues" },
];

function detailHref(kind: EntityKind, id: string) {
  if (kind === "technologies") return `/impact/${id}`;
  if (kind === "issues") return `/issues/${id}`;
  return `/${kind}/${id}`;
}

export default function ExplorerPage() {
  const [kind, setKind] = useState<EntityKind>("developers");
  const [search, setSearch] = useState("");
  const debouncedSearch = useDebouncedValue(search, 250);

  const url = `/api/${kind}${debouncedSearch ? `?search=${encodeURIComponent(debouncedSearch)}` : ""}`;
  const { data, loading, error, retry } = useFetch<Developer[] | Project[] | Technology[] | IssueListItem[]>(url);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-xl font-semibold text-gray-900">Explorer</h1>
        <p className="mt-1 text-sm text-gray-500">Browse developers, projects, technologies, and issues.</p>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex gap-1 rounded-lg bg-gray-100 p-1">
          {TABS.map((tab) => (
            <button
              key={tab.key}
              onClick={() => {
                setKind(tab.key);
                setSearch("");
              }}
              className={`rounded-md px-3 py-1.5 text-sm font-medium ${
                kind === tab.key ? "bg-white text-gray-900 shadow-sm" : "text-gray-500 hover:text-gray-900"
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>
        <input
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder={`Search ${kind}...`}
          className="w-64 rounded-md border border-gray-300 px-3 py-1.5 text-sm focus:border-gray-400 focus:outline-none"
        />
      </div>

      {loading && <LoadingState />}
      {error && <ErrorState message={error} onRetry={retry} />}

      {data && data.length === 0 && (
        <EmptyState title="No results" description="Try a different search term." />
      )}

      {data && data.length > 0 && (
        <div className="divide-y divide-gray-200 rounded-lg border border-gray-200 bg-white">
          {kind === "developers" &&
            (data as Developer[]).map((d) => (
              <Link key={d.id} href={detailHref(kind, d.id)} className="flex items-center justify-between px-4 py-3 hover:bg-gray-50">
                <div>
                  <p className="text-sm font-medium text-gray-900">{d.name}</p>
                  <p className="text-xs text-gray-500">{d.role}</p>
                </div>
                <span className="text-xs text-gray-400">{d.experienceYears} yrs</span>
              </Link>
            ))}

          {kind === "projects" &&
            (data as Project[]).map((p) => (
              <Link key={p.id} href={detailHref(kind, p.id)} className="flex items-center justify-between px-4 py-3 hover:bg-gray-50">
                <div>
                  <p className="text-sm font-medium text-gray-900">{p.name}</p>
                  <p className="text-xs text-gray-500">{p.description}</p>
                </div>
                <StatusBadge status={p.status} />
              </Link>
            ))}

          {kind === "technologies" &&
            (data as Technology[]).map((t) => (
              <Link key={t.id} href={detailHref(kind, t.id)} className="flex items-center justify-between px-4 py-3 hover:bg-gray-50">
                <p className="text-sm font-medium text-gray-900">{t.name}</p>
                <span className="text-xs text-gray-400">{t.category}</span>
              </Link>
            ))}

          {kind === "issues" &&
            (data as IssueListItem[]).map((i) => (
              <Link key={i.id} href={detailHref(kind, i.id)} className="flex items-center justify-between gap-4 px-4 py-3 hover:bg-gray-50">
                <div>
                  <p className="text-sm font-medium text-gray-900">{i.title}</p>
                  <p className="text-xs text-gray-500">{i.projectName}</p>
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
