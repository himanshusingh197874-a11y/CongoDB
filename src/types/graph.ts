export interface Developer {
  id: string;
  name: string;
  role: string;
  experienceYears: number;
}

export interface Project {
  id: string;
  name: string;
  description: string;
  status: "ACTIVE" | "MAINTENANCE" | "ARCHIVED";
}

export interface Technology {
  id: string;
  name: string;
  category: string;
}

export interface Repository {
  id: string;
  name: string;
  url: string;
  language: string;
}

export type IssueSeverity = "LOW" | "MEDIUM" | "HIGH" | "CRITICAL";
export type IssueStatus = "OPEN" | "IN_PROGRESS" | "RESOLVED";

export interface Issue {
  id: string;
  title: string;
  description: string;
  severity: IssueSeverity;
  status: IssueStatus;
  reportedAt: string;
}

export interface KnownTechnology extends Technology {
  proficiency: number;
  yearsExperience: number;
}

export interface WorkedOnProject extends Project {
  role: string;
  current: boolean;
}

export interface RankedExpert extends Developer {
  matchedTechnologies: string[];
  score: number;
}
