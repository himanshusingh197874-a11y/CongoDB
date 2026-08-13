import { Users, FolderKanban, Cpu, Bug } from "lucide-react";

export type EntityKind = "developers" | "projects" | "technologies" | "issues";

export const ENTITY_TYPES: { key: EntityKind; label: string; icon: typeof Users }[] = [
  { key: "developers", label: "Developers", icon: Users },
  { key: "projects", label: "Projects", icon: FolderKanban },
  { key: "technologies", label: "Technologies", icon: Cpu },
  { key: "issues", label: "Issues", icon: Bug },
];

export function entityDetailHref(kind: EntityKind, id: string) {
  if (kind === "technologies") return `/impact/${id}`;
  if (kind === "issues") return `/issues/${id}`;
  return `/${kind}/${id}`;
}

// graph nodes carry a Neo4j label (Developer, Project, ...), not an EntityKind
// (Repository has no detail page of its own, so it returns null)
export function nodeLabelDetailHref(label: string, id: string): string | null {
  switch (label) {
    case "Developer":
      return `/developers/${id}`;
    case "Project":
      return `/projects/${id}`;
    case "Technology":
      return `/impact/${id}`;
    case "Issue":
      return `/issues/${id}`;
    default:
      return null;
  }
}
