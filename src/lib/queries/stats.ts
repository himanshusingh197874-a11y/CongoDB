import { runQuery } from "@/lib/db/cognodb";

export interface DashboardStats {
  developerCount: number;
  projectCount: number;
  technologyCount: number;
  repositoryCount: number;
  openIssueCount: number;
  criticalOpenIssues: { id: string; title: string; severity: string; projectName: string }[];
}

export async function getDashboardStats(): Promise<DashboardStats> {
  const [developers, projects, technologies, repositories, openIssues, criticalOpenIssues] = await Promise.all([
    runQuery<{ n: number }>("MATCH (d:Developer) RETURN count(d) AS n"),
    runQuery<{ n: number }>("MATCH (p:Project) RETURN count(p) AS n"),
    runQuery<{ n: number }>("MATCH (t:Technology) RETURN count(t) AS n"),
    runQuery<{ n: number }>("MATCH (r:Repository) RETURN count(r) AS n"),
    runQuery<{ n: number }>("MATCH (i:Issue) WHERE i.status <> 'RESOLVED' RETURN count(i) AS n"),
    runQuery<{ id: string; title: string; severity: string; projectName: string }>(
      `MATCH (p:Project)-[:HAS_ISSUE]->(i:Issue)
       WHERE i.status <> 'RESOLVED' AND i.severity IN ['CRITICAL', 'HIGH']
       RETURN i.id AS id, i.title AS title, i.severity AS severity, p.name AS projectName
       ORDER BY CASE i.severity WHEN 'CRITICAL' THEN 0 ELSE 1 END, i.reportedAt DESC
       LIMIT 8`
    ),
  ]);

  return {
    developerCount: developers[0].n,
    projectCount: projects[0].n,
    technologyCount: technologies[0].n,
    repositoryCount: repositories[0].n,
    openIssueCount: openIssues[0].n,
    criticalOpenIssues,
  };
}
