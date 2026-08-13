# Eng Graph Explorer

An internal tool for exploring how developers, projects, technologies, repositories,
and issues connect across an engineering org. Built on CognoDB (a managed graph
database) via the official Neo4j driver, with a Next.js app on top.

Live demo: [(https://congo-db.vercel.app/)]
Screen recording: docs\screen-recording.mp4

## The problem

In any engineering org past a certain size, two questions come up constantly and
neither is easy to answer from a wiki or a spreadsheet:

- **Impact analysis** — "We're thinking about dropping PostgreSQL 12 support. What
  actually breaks?" You need to walk technology → every project using it → every
  repository and open issue tied to those projects. That's three hops, and the
  answer changes as projects pick up and drop dependencies.
- **Expert discovery** — "This project has a critical bug and nobody on the team
  has touched this part of the stack before. Who in the org actually knows this
  technology?" You want to search across project → technology → developer, ranked
  by how well each candidate knows the relevant stack, and specifically flag people
  who know it but aren't already on the project (that's the useful case, they're
  the ones nobody would think to ask).

Both questions are about walking relationships several hops deep and ranking what
comes back. That's what this app does.

## Why a graph database?

The data itself isn't exotic — developers, projects, technologies, repos, issues.
A relational schema for this is a handful of tables and join tables, and for
single-hop lookups (list a project's technologies) SQL is perfectly fine.

Where it stops being fine is the moment a question spans more than one hop and
needs to rank or filter along the way. "Which developers know a technology used
by a project with a critical open issue, but aren't staffed on that project" is a
four-table join (developer → knows → technology → uses → project → has_issue →
issue) plus a `NOT EXISTS` correlated subquery against a fifth relationship
(worked_on) to exclude people already on the team. In SQL each additional hop is
another join, and the query gets harder to write and slower to run as the schema
grows. In Cypher it's one pattern:

```cypher
MATCH (i:Issue {id: $issueId})<-[:HAS_ISSUE]-(p:Project)-[:USES]->(t:Technology)<-[k:KNOWS]-(d:Developer)
```

with the "not already on the team" check added as a plain list-membership test
against that developer's own `WORKED_ON` edges. No join planning, no query that
gets uglier every time the traversal grows by a hop. That's the actual argument
for a graph model here — not that graphs are faster in general, but that the
questions this app answers are inherently about paths and neighborhoods, and a
graph database represents those directly instead of reconstructing them at query
time.

## Data model

```mermaid
graph LR
    D[Developer]
    P[Project]
    T[Technology]
    R[Repository]
    I[Issue]

    D -->|WORKED_ON| P
    D -->|KNOWS| T
    P -->|USES| T
    P -->|HAS_REPOSITORY| R
    P -->|HAS_ISSUE| I
```

**Nodes**

| Label | Properties |
|---|---|
| `Developer` | `id, name, role, experienceYears` |
| `Project` | `id, name, description, status` |
| `Technology` | `id, name, category` |
| `Repository` | `id, name, url, language` |
| `Issue` | `id, title, description, severity, status, reportedAt` |

**Relationships**

| Type | Direction | Properties |
|---|---|---|
| `WORKED_ON` | Developer → Project | `role, current` |
| `KNOWS` | Developer → Technology | `proficiency (1-5), yearsExperience` |
| `USES` | Project → Technology | — |
| `HAS_REPOSITORY` | Project → Repository | — |
| `HAS_ISSUE` | Project → Issue | — |

The two relationship properties that aren't just existence checks (`KNOWS.proficiency`
and `WORKED_ON.current`) are the ones the ranking logic actually depends on — without
them, expert discovery degrades to an unordered set of "has this developer ever
touched this technology," which isn't useful.

## Tech stack

- Next.js (App Router) + TypeScript, single app, API routes as the backend
- Tailwind CSS
- `neo4j-driver` (official) against CognoDB's Bolt endpoint
- `@xyflow/react` for the graph view visualization
- `zod` for request validation, `@faker-js/faker` for seed data
- No ORM, no auth, no separate backend service — none of that is needed at this scale

## Project structure

```
scripts/seed.ts              seed data generation + load
src/
  app/
    page.tsx                 dashboard
    explorer/                browse/search all four entity types
    developers/[id]/         developer detail
    projects/[id]/           project detail
    impact/[id]/             technology detail + impact analysis
    issues/[id]/             issue detail + expert discovery
    graph/[entityType]/[id]/ graph view (React Flow)
    api/                     route handlers, one per resource
  components/                Nav, badges, loading/empty/error states
  lib/
    db/cognodb.ts            driver singleton, query runner, error wrapping
    queries/                 the Cypher behind each feature
    validation/              zod schemas for query params
  types/graph.ts             shared node/relationship types
```

A technology's "detail page" is its impact analysis, and an issue's "detail page"
is its expert discovery — there's no separate bare page for either, since the
interesting content for those two entity types _is_ that analysis.

## Setup

### 1. Create a CognoDB instance

1. Sign up at [console.cognodb.com/signup](https://console.cognodb.com/signup) (free, no card required).
2. Create a free `c0` instance, any region. Takes under a minute.
3. Copy the connection URI (`bolt+s://<instance-id>.databases.cognodb.cloud`) and the
   generated password for user `cognodb` — it's shown once.

### 2. Configure environment variables

```bash
cp .env.example .env.local
```

```
COGNODB_URI=bolt+s://<instance-id>.databases.cognodb.cloud
COGNODB_USERNAME=cognodb
COGNODB_PASSWORD=<your password>
```

### 3. Install, seed, run

```bash
npm install
npm run seed   # wipes and reloads: 26 developers, 12 projects, 18 technologies,
               # ~23 repositories, 50 issues, and all relationships between them
npm run dev
```

Open http://localhost:3000.

## The main queries

All queries are parameterized through the driver (`session.run(cypher, params)`) —
no string-built Cypher anywhere.

**1. Technology impact analysis** (`lib/queries/impact.ts`) — three hops out from a
technology: which projects use it, which repositories those projects own, and which
of their issues are still open. This is the impact-analysis screen.

**2. Expert discovery** (`lib/queries/experts.ts`) — the flagship query. Issue →
Project → Technology → Developer, four hops, ranked by summed proficiency across
whichever technologies each developer knows. Each result is also checked against
that developer's own `WORKED_ON` edges to flag people who know the stack but aren't
on the project — the part a relational join can express but only awkwardly.

**3. Mutual/shared context lookups** — developer and project detail pages fan out
one hop in a few directions at once (a project's technologies, repositories, and
issues in a single request) instead of three separate queries.

**4. Graph view** (`lib/queries/graph.ts`) — direct (1-hop) neighborhood of any
node, used for the visual graph. Kept intentionally shallow; the multi-hop
questions are answered by impact analysis and expert discovery, which know what
they're looking for. A generic "expand forever" graph view doesn't add much beyond
what those two already show.

**5. Dashboard counts** — five small `count()` queries rather than one combined
query with multiple `OPTIONAL MATCH` branches, since the combined version does
more work for no real benefit at this scale.

### A CognoDB quirk worth noting

While building the expert discovery query, reusing an already-bound node variable
as the target of a relationship inside a nested `OPTIONAL MATCH` (`OPTIONAL MATCH
(d)-[:WORKED_ON]->(p)` where `p` was bound earlier in the same query) silently
re-bound `p` as a fresh variable instead of checking the specific node — it would
match `d` against *any* project they'd worked on, not the one already in scope.
The `experts.ts` query works around this by collecting each developer's worked-on
project ids as a plain list and checking membership (`p.id IN workedOnProjectIds`)
instead of relying on relationship existence against a reused binding.

## Error handling

`lib/db/cognodb.ts` wraps every driver call so connection failures, timeouts, and
bad credentials all surface as one `DbUnavailableError`. Route handlers catch that
and return a 503 with a plain-language message; no stack traces or credentials ever
reach the client. The frontend shows a retry-capable error banner instead of a blank
page or a crash — every page in the app does this, not just the dashboard.

## Screenshots

**Dashboard**
![Dashboard](docs/screenshots/dashboard.png)

**Explorer**
![Explorer](docs/screenshots/explorer.png)

**Project detail**
![Project detail](docs/screenshots/project-detail.png)

**Impact analysis**
![Impact analysis](docs/screenshots/impact-analysis.png)

**Expert discovery**
![Expert discovery](docs/screenshots/expert-discovery.png)

**Graph view**
![Graph view](docs/screenshots/graph-view.png)

## Limitations / things I'd do next

- Search is a simple `CONTAINS` match, not full-text search — fine at this scale, not at 10x it.
- No auth. Fine for an internal tool demo, not for anything real.
- Graph view is a 1-hop neighborhood by design (see above), not a general graph browser.
