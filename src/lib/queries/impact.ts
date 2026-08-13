import { type Node } from "neo4j-driver";
import { props, runQuery } from "@/lib/db/cognodb";
import type { Issue, Project, Repository, Technology } from "@/types/graph";

export interface TechnologyImpact {
  technology: Technology;
  projects: {
    project: Project;
    repositories: Repository[];
    openIssues: Issue[];
  }[];
}

// three hops out from a single technology: Technology <- Project -> Repository
// and Technology <- Project -> Issue (open only). In SQL this is the same
// question but spread across three join tables with a status filter tacked on.
export async function getTechnologyImpact(techId: string): Promise<TechnologyImpact | null> {
  const techRows = await runQuery<{ t: Node }>("MATCH (t:Technology {id: $id}) RETURN t", { id: techId });
  if (techRows.length === 0) return null;
  const technology = props<Technology>(techRows[0].t)!;

  const rows = await runQuery<{ p: Node | null; repos: Node[]; openIssues: Node[] }>(
    `MATCH (t:Technology {id: $id})
     OPTIONAL MATCH (t)<-[:USES]-(p:Project)
     OPTIONAL MATCH (p)-[:HAS_REPOSITORY]->(r:Repository)
     OPTIONAL MATCH (p)-[:HAS_ISSUE]->(i:Issue)
       WHERE i.status <> 'RESOLVED'
     RETURN p, collect(DISTINCT r) AS repos, collect(DISTINCT i) AS openIssues
     ORDER BY p.name`,
    { id: techId }
  );

  const projects = rows
    .filter((r) => r.p !== null)
    .map((r) => ({
      project: props<Project>(r.p)!,
      repositories: r.repos.map((n) => props<Repository>(n)!),
      openIssues: r.openIssues.map((n) => props<Issue>(n)!),
    }));

  return { technology, projects };
}
