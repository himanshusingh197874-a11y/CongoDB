import { type Node } from "neo4j-driver";
import { props, runQuery } from "@/lib/db/cognodb";
import type { Issue, Project, Repository, Technology } from "@/types/graph";

export async function listProjects(search?: string): Promise<Project[]> {
  const rows = await runQuery<{ p: Node }>(
    `MATCH (p:Project)
     WHERE $search IS NULL OR toLower(p.name) CONTAINS toLower($search)
     RETURN p ORDER BY p.name LIMIT 100`,
    { search: search ?? null }
  );
  return rows.map((r) => props<Project>(r.p)!);
}

export async function getProjectDetail(id: string): Promise<{
  project: Project;
  technologies: Technology[];
  repositories: Repository[];
  issues: Issue[];
} | null> {
  const projectRows = await runQuery<{ p: Node }>("MATCH (p:Project {id: $id}) RETURN p", { id });
  if (projectRows.length === 0) return null;
  const project = props<Project>(projectRows[0].p)!;

  const [techRows, repoRows, issueRows] = await Promise.all([
    runQuery<{ t: Node }>(
      "MATCH (:Project {id: $id})-[:USES]->(t:Technology) RETURN t ORDER BY t.name",
      { id }
    ),
    runQuery<{ r: Node }>(
      "MATCH (:Project {id: $id})-[:HAS_REPOSITORY]->(r:Repository) RETURN r ORDER BY r.name",
      { id }
    ),
    runQuery<{ i: Node }>(
      "MATCH (:Project {id: $id})-[:HAS_ISSUE]->(i:Issue) RETURN i ORDER BY i.reportedAt DESC",
      { id }
    ),
  ]);

  return {
    project,
    technologies: techRows.map((r) => props<Technology>(r.t)!),
    repositories: repoRows.map((r) => props<Repository>(r.r)!),
    issues: issueRows.map((r) => props<Issue>(r.i)!),
  };
}
