"use client";

import { use, useMemo } from "react";
import type { CSSProperties } from "react";
import { Waypoints } from "lucide-react";
import { ReactFlow, Background, Controls, type Node as FlowNode, type Edge as FlowEdge } from "@xyflow/react";
import "@xyflow/react/dist/style.css";
import { useFetch } from "@/lib/useFetch";
import { LoadingState, ErrorState, EmptyState } from "@/components/StateViews";
import { Breadcrumbs } from "@/components/Breadcrumbs";
import { nodeLabelDetailHref } from "@/lib/entityTypes";
import type { Neighborhood } from "@/lib/queries/graph";

const LABEL_COLORS: Record<string, string> = {
  Developer: "#2563eb",
  Project: "#7c3aed",
  Technology: "#059669",
  Repository: "#d97706",
  Issue: "#dc2626",
};

// nodes-per-ring before we start a new, wider ring — keeps high-degree nodes
// (e.g. a technology used by 8+ projects) from cramming into one crowded circle
const RING_CAPACITY = 8;
const BASE_RADIUS = 210;
const RING_STEP = 170;

function nodeStyle(label: string, isCenter: boolean): CSSProperties {
  return {
    background: isCenter ? "#0f172a" : "#ffffff",
    color: isCenter ? "#ffffff" : "#0f172a",
    border: `2px solid ${LABEL_COLORS[label] ?? "#94a3b8"}`,
    borderRadius: 10,
    padding: 8,
    fontSize: 12,
    fontFamily: "var(--font-sans)",
    whiteSpace: "pre-line",
    textAlign: "center",
    width: 140,
    boxShadow: "0 1px 2px rgba(15, 23, 42, 0.08)",
  };
}

function layout(neighborhood: Neighborhood): { nodes: FlowNode[]; edges: FlowEdge[] } {
  // group same-type neighbors together so the graph reads as clusters of
  // color rather than a random scatter, then ring them so a high-degree
  // node doesn't cram everything into one crowded circle
  const others = neighborhood.nodes
    .filter((n) => n.id !== neighborhood.center.id)
    .sort((a, b) => a.label.localeCompare(b.label) || a.name.localeCompare(b.name));

  const nodes: FlowNode[] = [
    {
      id: neighborhood.center.id,
      position: { x: 0, y: 0 },
      data: { label: `${neighborhood.center.name}\n${neighborhood.center.label}` },
      style: nodeStyle(neighborhood.center.label, true),
    },
    ...others.map((n, i) => {
      const ring = Math.floor(i / RING_CAPACITY);
      const posInRing = i % RING_CAPACITY;
      const countInRing = Math.min(RING_CAPACITY, others.length - ring * RING_CAPACITY);
      const angle = (2 * Math.PI * posInRing) / countInRing;
      const radius = BASE_RADIUS + ring * RING_STEP;
      return {
        id: n.id,
        position: { x: radius * Math.cos(angle), y: radius * Math.sin(angle) },
        data: { label: `${n.name}\n${n.label}` },
        style: nodeStyle(n.label, false),
      };
    }),
  ];

  const edges: FlowEdge[] = neighborhood.edges.map((e) => ({
    id: e.id,
    source: e.source,
    target: e.target,
    label: e.type,
    labelStyle: { fontSize: 10, fill: "#64748b" },
    style: { stroke: "#cbd5e1" },
  }));

  return { nodes, edges };
}

export default function GraphViewPage({ params }: { params: Promise<{ entityType: string; id: string }> }) {
  const { entityType, id } = use(params);
  const { data, loading, error, retry } = useFetch<Neighborhood>(`/api/graph/${entityType}/${id}`);

  const flow = useMemo(() => (data ? layout(data) : null), [data]);

  if (loading) return <LoadingState />;
  if (error) return <ErrorState message={error} onRetry={retry} />;
  if (!data || !flow) return null;

  const backHref = nodeLabelDetailHref(data.center.label, data.center.id);

  return (
    <div className="space-y-4">
      <div>
        <Breadcrumbs
          items={[
            { label: "Explorer", href: "/explorer" },
            ...(backHref ? [{ label: data.center.name, href: backHref }] : []),
            { label: "Graph" },
          ]}
        />
        <div className="mt-2 flex items-center gap-2">
          <Waypoints className="h-5 w-5 text-violet-600" />
          <div>
            <h1 className="text-xl font-semibold text-slate-900">{data.center.name}</h1>
            <p className="text-sm text-slate-500">Direct relationships for this {data.center.label.toLowerCase()}</p>
          </div>
        </div>
      </div>

      {flow.nodes.length <= 1 ? (
        <EmptyState title="No connections" description="This node has no direct relationships in the graph." />
      ) : (
        <>
          <div className="flex flex-wrap gap-3 text-xs text-slate-500">
            {Object.entries(LABEL_COLORS).map(([label, color]) => (
              <span key={label} className="flex items-center gap-1.5">
                <span className="h-2.5 w-2.5 rounded-full" style={{ backgroundColor: color }} />
                {label}
              </span>
            ))}
          </div>
          <div className="h-140 rounded-xl border border-slate-200 bg-white shadow-sm">
            <ReactFlow nodes={flow.nodes} edges={flow.edges} fitView proOptions={{ hideAttribution: true }}>
              <Background color="#e2e8f0" />
              <Controls showInteractive={false} />
            </ReactFlow>
          </div>
        </>
      )}
    </div>
  );
}
