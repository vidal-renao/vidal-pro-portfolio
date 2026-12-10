import { SITE } from "@/content/site";
import type { Project } from "@/content/projects";

interface ListItem {
  "@type": "ListItem";
  position: number;
  url: string;
  name: string;
}

export interface ProjectsItemList {
  "@context": "https://schema.org";
  "@type": "ItemList";
  itemListElement: ListItem[];
}

/** ItemList of the portfolio projects, in display order, for the home page. */
export function projectsItemList(locale: string, projects: Pick<Project, "slug">[], titleOf: (slug: string) => string): ProjectsItemList {
  return {
    "@context": "https://schema.org",
    "@type": "ItemList",
    itemListElement: projects.map(({ slug }, index) => ({
      "@type": "ListItem",
      position: index + 1,
      url: `${SITE.url}/${locale}/projects/${slug}`,
      name: titleOf(slug),
    })),
  };
}
