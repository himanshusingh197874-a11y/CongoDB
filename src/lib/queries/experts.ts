import { runQuery } from "@/lib/db/cognodb";
import type { Developer } from "@/types/graph";

export interface RankedExpert extends Developer {
  matchedTechnologies: string[];
  score: number;
  onProject: boolean;
}

// Issue -> Project -> Technology -> Developer, ranked by summed KNOWS.proficiency
// across whichever of the project's technologies each developer knows.
// The onProject flag is the part a relational schema struggles with: it's a
// NOT EXISTS-style check against a different relationship (WORKED_ON) nested
// inside an already multi-hop traversal.
//
// Note: we deliberately don't reuse the already-bound `p` inside a nested
// OPTIONAL MATCH/exists() pattern to check WORKED_ON. CognoDB's Cypher engine
// re-binds a reused node variable as fresh inside those nested contexts
// instead of respecting the outer binding, which silently produces wrong
// results. Collecting each developer's worked-on project ids as plain values
// and checking list membership sidesteps that entirely.
export async function getIssueExperts(issueId: string): Promise<RankedExpert[]> {
  const rows = await runQuery<{
    id: string;
    name: string;
    role: string;
    experienceYears: number;
    matchedTechnologies: string[];
    score: number;
    onProject: boolean;
  }>(
    `MATCH (i:Issue {id: $issueId})<-[:HAS_ISSUE]-(p:Project)-[:USES]->(t:Technology)<-[k:KNOWS]-(d:Developer)
     WITH p, d, collect(DISTINCT t.name) AS matchedTechnologies, sum(k.proficiency) AS score
     OPTIONAL MATCH (d)-[:WORKED_ON]->(wp:Project)
     WITH p, d, matchedTechnologies, score, collect(DISTINCT wp.id) AS workedOnProjectIds
     RETURN d.id AS id, d.name AS name, d.role AS role, d.experienceYears AS experienceYears,
            matchedTechnologies, score, (p.id IN workedOnProjectIds) AS onProject
     ORDER BY score DESC
     LIMIT 10`,
    { issueId }
  );
  return rows;
}
