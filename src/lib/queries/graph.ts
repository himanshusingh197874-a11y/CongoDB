import { type Node, type Relationship } from "neo4j-driver";
import { runQuery } from "@/lib/db/cognodb";

export interface GraphNode {
  id: string;
  label: string;
  name: string;
}

export interface GraphEdge {
  id: string;
  source: string;
  target: string;
  type: string;
}

export interface Neighborhood {
  center: GraphNode;
  nodes: GraphNode[];
  edges: GraphEdge[];
}

function toGraphNode(node: Node): GraphNode {
  const p = node.properties as { id: string; name?: string; title?: string };
  return { id: p.id, label: node.labels[0], name: p.name ?? p.title ?? p.id };
}

// direct (1-hop) neighborhood of a single node, used for Graph View. Deeper
// traversals live in impact.ts and experts.ts where they answer a specific
// question rather than just drawing more circles on screen.
export async function getNeighborhood(label: string, id: string): Promise<Neighborhood | null> {
  const rows = await runQuery<{ n: Node; r: Relationship | null; m: Node | null }>(
    `MATCH (n) WHERE $label IN labels(n) AND n.id = $id
     OPTIONAL MATCH (n)-[r]-(m)
     RETURN n, r, m`,
    { label, id }
  );
  if (rows.length === 0) return null;

  const center = toGraphNode(rows[0].n);
  const neighborsById = new Map<string, GraphNode>();
  const edges: GraphEdge[] = [];

  for (const row of rows) {
    if (!row.m || !row.r) continue;
    const neighbor = toGraphNode(row.m);
    neighborsById.set(neighbor.id, neighbor);
    const forward = row.r.startNodeElementId === row.n.elementId;
    edges.push({
      id: row.r.elementId,
      source: forward ? center.id : neighbor.id,
      target: forward ? neighbor.id : center.id,
      type: row.r.type,
    });
  }

  return { center, nodes: [center, ...neighborsById.values()], edges };
}
