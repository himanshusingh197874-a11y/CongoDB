import { type Node } from "neo4j-driver";
import { props, runQuery } from "@/lib/db/cognodb";
import type { Technology } from "@/types/graph";

export async function listTechnologies(search?: string): Promise<Technology[]> {
  const rows = await runQuery<{ t: Node }>(
    `MATCH (t:Technology)
     WHERE $search IS NULL OR toLower(t.name) CONTAINS toLower($search)
     RETURN t ORDER BY t.name LIMIT 100`,
    { search: search ?? null }
  );
  return rows.map((r) => props<Technology>(r.t)!);
}

export async function getTechnology(id: string): Promise<Technology | null> {
  const rows = await runQuery<{ t: Node }>("MATCH (t:Technology {id: $id}) RETURN t", { id });
  return rows.length ? props<Technology>(rows[0].t) : null;
}
