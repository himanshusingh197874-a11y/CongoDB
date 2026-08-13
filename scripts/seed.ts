import { config } from "dotenv";
config({ path: ".env.local" });

import { faker } from "@faker-js/faker";
import { runQuery } from "../src/lib/db/cognodb";

const TECHNOLOGIES = [
  { name: "Node.js", category: "Runtime" },
  { name: "TypeScript", category: "Language" },
  { name: "Python", category: "Language" },
  { name: "Go", category: "Language" },
  { name: "React", category: "Frontend" },
  { name: "Next.js", category: "Frontend" },
  { name: "PostgreSQL", category: "Database" },
  { name: "MongoDB", category: "Database" },
  { name: "Redis", category: "Database" },
  { name: "FastAPI", category: "Backend Framework" },
  { name: "Django", category: "Backend Framework" },
  { name: "Docker", category: "Infra" },
  { name: "Kubernetes", category: "Infra" },
  { name: "AWS", category: "Cloud" },
  { name: "Terraform", category: "Infra" },
  { name: "Kafka", category: "Messaging" },
  { name: "RabbitMQ", category: "Messaging" },
  { name: "GraphQL", category: "API" },
];

const PROJECTS = [
  { name: "Payment Service", description: "Handles card and bank payment processing", status: "ACTIVE" },
  { name: "Order Management", description: "Order lifecycle from cart to fulfillment", status: "ACTIVE" },
  { name: "Analytics Platform", description: "Internal event tracking and reporting", status: "ACTIVE" },
  { name: "Notification Service", description: "Email, SMS and push notification delivery", status: "MAINTENANCE" },
  { name: "Developer Portal", description: "Internal docs and API reference site", status: "ACTIVE" },
  { name: "Identity & Access", description: "Auth, SSO and permissions", status: "ACTIVE" },
  { name: "Search Service", description: "Product and content search", status: "ACTIVE" },
  { name: "Billing Engine", description: "Invoicing and subscription billing", status: "ACTIVE" },
  { name: "Fraud Detection", description: "Transaction risk scoring", status: "ACTIVE" },
  { name: "Customer Support Portal", description: "Ticketing and support agent tools", status: "MAINTENANCE" },
  { name: "Inventory Service", description: "Stock levels across warehouses", status: "ACTIVE" },
  { name: "Recommendation Engine", description: "Product recommendations", status: "ARCHIVED" },
] as const;

const ROLES = [
  "Backend Engineer",
  "Frontend Engineer",
  "Full Stack Engineer",
  "DevOps Engineer",
  "Data Engineer",
  "SRE",
  "QA Engineer",
  "Engineering Manager",
];

const ISSUE_TEMPLATES = [
  (p: string) => `Memory leak under load in ${p}`,
  (p: string) => `Intermittent 500 errors from ${p}`,
  () => `Race condition in queue consumer`,
  (p: string, t: string) => `${t} client throws timeout errors in ${p}`,
  () => `Flaky integration tests on CI`,
  (p: string) => `${p} slow to respond during peak traffic`,
  (p: string, t: string) => `Upgrade blocked: ${t} version deprecated`,
  () => `Incorrect pagination on list endpoint`,
  (p: string) => `${p} returns stale cached data`,
  () => `Missing input validation allows malformed requests`,
  (p: string) => `Deploy pipeline failing for ${p}`,
  (p: string, t: string) => `${t} connection pool exhausted in ${p}`,
  () => `Duplicate events processed twice`,
  (p: string) => `${p} health check flapping in staging`,
  () => `Unhandled exception crashes worker process`,
];

type Severity = "LOW" | "MEDIUM" | "HIGH" | "CRITICAL";
const STATUSES = ["OPEN", "IN_PROGRESS", "RESOLVED"] as const;

function pick<T>(arr: readonly T[]): T {
  return arr[Math.floor(Math.random() * arr.length)];
}

function pickSeverity(): Severity {
  const r = Math.random();
  if (r < 0.15) return "CRITICAL";
  if (r < 0.4) return "HIGH";
  if (r < 0.75) return "MEDIUM";
  return "LOW";
}

function pickStatus(severity: string): (typeof STATUSES)[number] {
  // critical issues are less likely to already be resolved, mostly for demo purposes
  if (severity === "CRITICAL") return pick(["OPEN", "OPEN", "IN_PROGRESS", "RESOLVED"]);
  return pick(STATUSES);
}

function sample<T>(arr: T[], count: number): T[] {
  const copy = [...arr];
  const out: T[] = [];
  for (let i = 0; i < count && copy.length > 0; i++) {
    const idx = Math.floor(Math.random() * copy.length);
    out.push(copy.splice(idx, 1)[0]);
  }
  return out;
}

async function main() {
  console.log("wiping existing data...");
  await runQuery("MATCH (n) DETACH DELETE n");

  console.log("creating constraints...");
  for (const label of ["Developer", "Project", "Technology", "Repository", "Issue"]) {
    await runQuery(`CREATE CONSTRAINT IF NOT EXISTS FOR (n:${label}) REQUIRE n.id IS UNIQUE`);
  }

  const technologies = TECHNOLOGIES.map((t, i) => ({ id: `tech-${i + 1}`, ...t }));
  const projects = PROJECTS.map((p, i) => ({ id: `proj-${i + 1}`, ...p }));

  console.log("creating technologies...");
  await runQuery(
    "UNWIND $rows AS row CREATE (t:Technology {id: row.id, name: row.name, category: row.category})",
    { rows: technologies }
  );

  console.log("creating projects...");
  await runQuery(
    "UNWIND $rows AS row CREATE (p:Project {id: row.id, name: row.name, description: row.description, status: row.status})",
    { rows: projects }
  );

  const repositories: { id: string; projectId: string; name: string; url: string; language: string }[] = [];
  let repoCounter = 1;
  for (const project of projects) {
    const slug = project.name.toLowerCase().replace(/[^a-z]+/g, "-").replace(/(^-|-$)/g, "");
    const suffixes = project.status === "ARCHIVED" ? ["api"] : ["api", "web"];
    for (const suffix of suffixes) {
      repositories.push({
        id: `repo-${repoCounter++}`,
        projectId: project.id,
        name: `${slug}-${suffix}`,
        url: `https://github.com/example-org/${slug}-${suffix}`,
        language: suffix === "web" ? "TypeScript" : pick(["TypeScript", "Python", "Go"]),
      });
    }
  }

  console.log("creating repositories...");
  await runQuery(
    "UNWIND $rows AS row CREATE (r:Repository {id: row.id, name: row.name, url: row.url, language: row.language})",
    { rows: repositories }
  );
  await runQuery(
    `UNWIND $rows AS row
     MATCH (p:Project {id: row.projectId}), (r:Repository {id: row.id})
     CREATE (p)-[:HAS_REPOSITORY]->(r)`,
    { rows: repositories }
  );

  const usesRows: { projectId: string; techId: string }[] = [];
  for (const project of projects) {
    const techCount = faker.number.int({ min: 3, max: 6 });
    for (const tech of sample(technologies, techCount)) {
      usesRows.push({ projectId: project.id, techId: tech.id });
    }
  }

  console.log("linking projects to technologies...");
  await runQuery(
    `UNWIND $rows AS row
     MATCH (p:Project {id: row.projectId}), (t:Technology {id: row.techId})
     CREATE (p)-[:USES]->(t)`,
    { rows: usesRows }
  );

  const issues: {
    id: string;
    projectId: string;
    title: string;
    description: string;
    severity: string;
    status: string;
    reportedAt: string;
  }[] = [];
  let issueCounter = 1;
  const totalIssues = 50;
  // weight issue distribution toward a handful of "hot" projects
  const hotProjects = [projects[0], projects[8], projects[1]];
  for (let i = 0; i < totalIssues; i++) {
    const project = Math.random() < 0.4 ? pick(hotProjects) : pick(projects);
    const projectTechIds = usesRows.filter((r) => r.projectId === project.id).map((r) => r.techId);
    const pickedTechId = projectTechIds.length ? pick(projectTechIds) : null;
    const techName = pickedTechId ? technologies.find((t) => t.id === pickedTechId)!.name : "the service";
    const severity = pickSeverity();
    const status = pickStatus(severity);
    const template = pick(ISSUE_TEMPLATES);
    const title = template(project.name, techName);
    const reportedAt = faker.date.past({ years: 1 }).toISOString().slice(0, 10);
    issues.push({
      id: `issue-${issueCounter++}`,
      projectId: project.id,
      title,
      description: faker.hacker.phrase(),
      severity,
      status,
      reportedAt,
    });
  }

  console.log("creating issues...");
  await runQuery(
    `UNWIND $rows AS row
     CREATE (i:Issue {id: row.id, title: row.title, description: row.description,
                       severity: row.severity, status: row.status, reportedAt: row.reportedAt})`,
    { rows: issues }
  );
  await runQuery(
    `UNWIND $rows AS row
     MATCH (p:Project {id: row.projectId}), (i:Issue {id: row.id})
     CREATE (p)-[:HAS_ISSUE]->(i)`,
    { rows: issues }
  );

  const developers = Array.from({ length: 26 }, (_, i) => ({
    id: `dev-${i + 1}`,
    name: faker.person.fullName(),
    role: pick(ROLES),
    experienceYears: faker.number.int({ min: 1, max: 14 }),
  }));

  console.log("creating developers...");
  await runQuery(
    "UNWIND $rows AS row CREATE (d:Developer {id: row.id, name: row.name, role: row.role, experienceYears: row.experienceYears})",
    { rows: developers }
  );

  const worksOnRows: { devId: string; projectId: string; role: string; current: boolean }[] = [];
  for (const dev of developers) {
    const projectCount = faker.number.int({ min: 1, max: 3 });
    const assigned = sample(projects, projectCount);
    assigned.forEach((project, idx) => {
      worksOnRows.push({
        devId: dev.id,
        projectId: project.id,
        role: dev.role,
        current: idx === 0 ? faker.datatype.boolean(0.75) : false,
      });
    });
  }

  console.log("linking developers to projects...");
  await runQuery(
    `UNWIND $rows AS row
     MATCH (d:Developer {id: row.devId}), (p:Project {id: row.projectId})
     CREATE (d)-[:WORKED_ON {role: row.role, current: row.current}]->(p)`,
    { rows: worksOnRows }
  );

  const knowsRows: { devId: string; techId: string; proficiency: number; yearsExperience: number }[] = [];
  for (const dev of developers) {
    const techCount = faker.number.int({ min: 3, max: 8 });
    for (const tech of sample(technologies, techCount)) {
      knowsRows.push({
        devId: dev.id,
        techId: tech.id,
        proficiency: faker.number.int({ min: 1, max: 5 }),
        yearsExperience: faker.number.int({ min: 1, max: Math.min(dev.experienceYears, 10) }),
      });
    }
  }

  console.log("linking developers to technologies...");
  await runQuery(
    `UNWIND $rows AS row
     MATCH (d:Developer {id: row.devId}), (t:Technology {id: row.techId})
     CREATE (d)-[:KNOWS {proficiency: row.proficiency, yearsExperience: row.yearsExperience}]->(t)`,
    { rows: knowsRows }
  );

  console.log("done:");
  for (const label of ["Developer", "Project", "Technology", "Repository", "Issue"]) {
    const [row] = await runQuery<{ n: number }>(`MATCH (n:${label}) RETURN count(n) AS n`);
    console.log(`  ${label}: ${row.n}`);
  }

  process.exit(0);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
