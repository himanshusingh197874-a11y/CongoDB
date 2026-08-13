import { type Node, type Relationship } from "neo4j-driver";
import { props, runQuery } from "@/lib/db/cognodb";
import type { Developer, KnownTechnology, WorkedOnProject } from "@/types/graph";

export async function listDevelopers(search?: string): Promise<Developer[]> {
  const rows = await runQuery<{ d: Node }>(
    `MATCH (d:Developer)
     WHERE $search IS NULL OR toLower(d.name) CONTAINS toLower($search)
     RETURN d ORDER BY d.name LIMIT 100`,
    { search: search ?? null }
  );
  return rows.map((r) => props<Developer>(r.d)!);
}

export async function getDeveloperDetail(id: string): Promise<{
  developer: Developer;
  technologies: KnownTechnology[];
  projects: WorkedOnProject[];
} | null> {
  const devRows = await runQuery<{ d: Node }>("MATCH (d:Developer {id: $id}) RETURN d", { id });
  if (devRows.length === 0) return null;
  const developer = props<Developer>(devRows[0].d)!;

  const techRows = await runQuery<{ t: Node; k: Relationship }>(
    `MATCH (d:Developer {id: $id})-[k:KNOWS]->(t:Technology)
     RETURN t, k ORDER BY k.proficiency DESC`,
    { id }
  );
  const technologies = techRows.map((r) => ({
    ...props<{ id: string; name: string; category: string }>(r.t)!,
    ...props<{ proficiency: number; yearsExperience: number }>(r.k)!,
  }));

  const projectRows = await runQuery<{ p: Node; w: Relationship }>(
    `MATCH (d:Developer {id: $id})-[w:WORKED_ON]->(p:Project)
     RETURN p, w ORDER BY w.current DESC, p.name`,
    { id }
  );
  const projects = projectRows.map((r) => ({
    ...props<{ id: string; name: string; description: string; status: "ACTIVE" | "MAINTENANCE" | "ARCHIVED" }>(r.p)!,
    ...props<{ role: string; current: boolean }>(r.w)!,
  }));

  return { developer, technologies, projects };
}
