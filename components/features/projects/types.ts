import type { ProjectCategory, ProjectStatus } from "@/content/projects";

/** A project with its copy resolved for the current locale (serialisable for the client explorer). */
export interface LocalizedProject {
  slug: string;
  detailUrl: string;
  title: string;
  summary: string;
  highlights: string[];
  categories: ProjectCategory[];
  status: ProjectStatus;
  stack: string[];
  url: string;
  repo: string | null;
  image: string | null;
  featured: boolean;
  bridge: boolean;
}

export interface ExplorerLabels {
  search: string;
  all: string;
  countOne: string;
  countOther: string;
  empty: string;
  clear: string;
  open: string;
  code: string;
  private: string;
  featured: string;
  bridge: string;
  moreFacts: string;
  showAll: string;
  status: Record<ProjectStatus, string>;
  category: Record<ProjectCategory, string>;
}
