import type { MetadataRoute } from "next";
import { routing } from "@/i18n/routing";
import { SITE } from "@/content/site";
import { PROJECTS } from "@/content/projects";

/** Keep sitemap language alternates in sync with generateMetadata() in the locale layout. */
export default function sitemap(): MetadataRoute.Sitemap {
  return ["", "/privacy", ...PROJECTS.map(({ slug }) => `/projects/${slug}`)].flatMap((path) => {
    const languages = {
      ...Object.fromEntries(routing.locales.map((locale) => [locale, `${SITE.url}/${locale}${path}`])),
      "x-default": `${SITE.url}/${routing.defaultLocale}${path}`,
    };
    return routing.locales.map((locale) => ({
      url: `${SITE.url}/${locale}${path}`,
      alternates: { languages },
    }));
  });
}
