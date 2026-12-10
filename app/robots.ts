import type { MetadataRoute } from "next";
import { SITE } from "@/content/site";
import { routing } from "@/i18n/routing";

const BASE_URL = SITE.url;

export default function robots(): MetadataRoute.Robots {
  return {
    rules: [
      {
        userAgent: "*",
        allow: "/",
        disallow: ["/api/", ...routing.locales.map((locale) => `/${locale}/print`), ...routing.locales.map((locale) => `/${locale}/cv`)],
      },
    ],
    sitemap: `${BASE_URL}/sitemap.xml`,
    host: BASE_URL,
  };
}
