import { type Node } from "neo4j-driver";
import { props, runQuery } from "@/lib/db/cognodb";
import type { Issue, IssueSeverity, IssueStatus, Project } from "@/types/graph";

export interface IssueListItem extends Issue {
  projectId: string;
  projectName: string;
}

export async function listIssues(filters?: {
  status?: IssueStatus;
  severity?: IssueSeverity;
  search?: string;
}): Promise<IssueListItem[]> {
  const rows = await runQuery<{ i: Node; p: Node }>(
    `MATCH (p:Project)-[:HAS_ISSUE]->(i:Issue)
     WHERE ($status IS NULL OR i.status = $status)
       AND ($severity IS NULL OR i.severity = $severity)
       AND ($search IS NULL OR toLower(i.title) CONTAINS toLower($search))
     RETURN i, p ORDER BY i.reportedAt DESC LIMIT 200`,
    {
      status: filters?.status ?? null,
      severity: filters?.severity ?? null,
      search: filters?.search ?? null,
    }
  );
  return rows.map((r) => {
    const issue = props<Issue>(r.i)!;
    const project = props<Project>(r.p)!;
    return { ...issue, projectId: project.id, projectName: project.name };
  });
}

export async function getIssueDetail(id: string): Promise<{ issue: Issue; project: Project } | null> {
  const rows = await runQuery<{ i: Node; p: Node }>(
    "MATCH (p:Project)-[:HAS_ISSUE]->(i:Issue {id: $id}) RETURN i, p",
    { id }
  );
  if (rows.length === 0) return null;
  return { issue: props<Issue>(rows[0].i)!, project: props<Project>(rows[0].p)! };
}
