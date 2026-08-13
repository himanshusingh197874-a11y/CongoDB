"use client";

import { use, useMemo } from "react";
import type { CSSProperties } from "react";
import { Waypoints } from "lucide-react";
import { ReactFlow, Background, Controls, type Node as FlowNode, type Edge as FlowEdge } from "@xyflow/react";
import "@xyflow/react/dist/style.css";
import { useFetch } from "@/lib/useFetch";
import { LoadingState, ErrorState, EmptyState } from "@/components/StateViews";
import type { Neighborhood } from "@/lib/queries/graph";

const LABEL_COLORS: Record<string, string> = {
  Developer: "#2563eb",
  Project: "#7c3aed",
  Technology: "#059669",
  Repository: "#d97706",
  Issue: "#dc2626",
};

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
  const others = neighborhood.nodes.filter((n) => n.id !== neighborhood.center.id);
  const radius = 220;

  const nodes: FlowNode[] = [
    {
      id: neighborhood.center.id,
      position: { x: 0, y: 0 },
      data: { label: `${neighborhood.center.name}\n${neighborhood.center.label}` },
      style: nodeStyle(neighborhood.center.label, true),
    },
    ...others.map((n, i) => {
      const angle = (2 * Math.PI * i) / Math.max(others.length, 1);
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

  return (
    <div className="space-y-4">
      <div className="flex items-center gap-2">
        <Waypoints className="h-5 w-5 text-violet-600" />
        <div>
          <h1 className="text-xl font-semibold text-slate-900">{data.center.name}</h1>
          <p className="text-sm text-slate-500">Direct relationships for this {data.center.label.toLowerCase()}</p>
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
