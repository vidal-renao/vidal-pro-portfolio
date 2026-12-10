import { getTranslations } from "next-intl/server";
import { PROJECTS } from "@/content/projects";
import { selectProjectGroups, selectProjectSlugs, type CvProjectGroupId, type CvVariant } from "./profileContent";

export interface CvProject {
  slug: string;
  title: string;
  summary: string;
  status: string;
  stack: string[];
  /** Host of the public URL, shown instead of the full link. */
  host: string;
}

/** Portfolio projects for the CV's Projects section, localized; same copy as the website cards. */
export async function loadCvProjects(locale: string, variant: CvVariant): Promise<CvProject[]> {
  return loadProjectsBySlugs(locale, selectProjectSlugs(variant));
}

export interface CvProjectGroup {
  id: CvProjectGroupId | null;
  projects: CvProject[];
}

/** Same projects, grouped (general profile: Systems / AI & automation). */
export async function loadCvProjectGroups(locale: string, variant: CvVariant): Promise<CvProjectGroup[]> {
  const groups = await Promise.all(selectProjectGroups(variant).map(async (g) => ({ id: g.id, projects: await loadProjectsBySlugs(locale, g.slugs) })));
  return groups.filter((g) => g.projects.length > 0);
}

async function loadProjectsBySlugs(locale: string, slugs: readonly string[]): Promise<CvProject[]> {
  if (slugs.length === 0) return [];
  const [t, ui] = await Promise.all([
    getTranslations({ locale, namespace: "projects.items" }),
    getTranslations({ locale, namespace: "ui.projects.status" }),
  ]);
  return slugs.flatMap((slug) => {
    const p = PROJECTS.find((project) => project.slug === slug);
    if (!p) return [];
    return [{
      slug,
      title: t(`${slug}.title`),
      summary: t(`${slug}.summary`),
      status: ui(p.status),
      stack: p.stack,
      host: new URL(p.url).host,
    }];
  });
}
