import { expect, test } from "@playwright/test";
import { PROJECTS } from "../../content/projects";
import en from "../../messages/en.json";
import de from "../../messages/de.json";
import es from "../../messages/es.json";

const origin = "https://vidal-pro-portfolio.vercel.app";
const locales = ["en", "de", "es"] as const;
const messages = { en, de, es };

test.describe("SEO indexability and internationalization", () => {
  for (const locale of locales) {
    test(`/${locale} exposes canonical, language alternates and identity data`, async ({ page }) => {
      const response = await page.goto(`/${locale}`);
      expect(response?.status()).toBe(200);
      await expect(page.locator("html")).toHaveAttribute("lang", locale);
      await expect(page.locator('link[rel="canonical"]')).toHaveAttribute("href", `${origin}/${locale}`);
      await expect(page.locator('meta[name="robots"][content*="noindex"]')).toHaveCount(0);
      for (const alternate of locales) {
        await expect(page.locator(`link[rel="alternate"][hreflang="${alternate}"]`)).toHaveAttribute("href", `${origin}/${alternate}`);
      }
      await expect(page.locator('link[rel="alternate"][hreflang="x-default"]')).toHaveAttribute("href", `${origin}/en`);
      // Identity graph from the locale layout plus the projects ItemList (VE-PORTFOLIO-V3 RF-SEO-02).
      await expect(page.locator('script[type="application/ld+json"]')).toHaveCount(2);
      await expect(page).toHaveTitle(/Vidal Reñao/);
      await expect(page.locator('meta[name="description"]')).toHaveAttribute("content", /Liechtenstein/);
      await expect(page.locator('meta[property="og:url"]')).toHaveAttribute("content", `${origin}/${locale}`);
      const identity = await page.locator('script[type="application/ld+json"]').first().textContent();
      const graph = JSON.parse(identity ?? "{}")["@graph"] as Array<Record<string, unknown>>;
      const person = graph.find((node) => node["@type"] === "Person");
      expect(person?.name).toBe("Vidal Reñao");
      expect(person?.["@id"]).toBe(`${origin}/#person`);
      expect(person?.hasCredential).toEqual(messages[locale].cvSystems.education.map(({ title }) => ({
        "@type": "EducationalOccupationalCredential", name: title, credentialCategory: "degree",
      })));
      expect(person?.hasCredential).toHaveLength(2);
      expect(person?.makesOffer).toEqual([
        "IT Systems Administration & Cloud Infrastructure (Microsoft 365, Entra ID, Windows Server)",
        "Full-Stack Web Engineering & AI Automation for Businesses",
      ].map((name) => ({
        "@type": "Offer",
        itemOffered: { "@type": "Service", name, areaServed: ["Switzerland", "Liechtenstein"] },
      })));
      expect(person?.makesOffer).toHaveLength(2);
      const profile = graph.find((node) => node["@type"] === "ProfilePage");
      expect(profile?.url).toBe(`${origin}/${locale}`);
      expect(profile?.inLanguage).toBe(locale);
    });
  }

  test("sitemap publishes canonical home, privacy and project URLs with matching alternates", async ({ request }) => {
    const response = await request.get("/sitemap.xml");
    expect(response.status()).toBe(200);
    const xml = await response.text();
    const entries = xml.match(/<url>[^]*?<\/url>/g) ?? [];
    expect(entries).toHaveLength(locales.length * (2 + PROJECTS.length));
    for (const suffix of ["", "/privacy", ...PROJECTS.map(({ slug }) => `/projects/${slug}`)]) {
      for (const locale of locales) {
        const entry = entries.find((value) => value.includes(`<loc>${origin}/${locale}${suffix}</loc>`));
        expect(entry).toBeDefined();
        for (const lang of locales) expect(entry).toContain(`hreflang="${lang}" href="${origin}/${lang}${suffix}"`);
        expect(entry).toContain(`hreflang="x-default" href="${origin}/en${suffix}"`);
      }
    }
    expect(xml).not.toContain("<lastmod>");
  });

  test("robots allows public pages and points to sitemap", async ({ request }) => {
    const response = await request.get("/robots.txt");
    expect(response.status()).toBe(200);
    const robots = await response.text();
    expect(robots).toContain("Allow: /");
    expect(robots).toContain("Disallow: /api/");
    for (const locale of locales) expect(robots).toContain(`Disallow: /${locale}/print`);
    expect(robots).not.toMatch(/^Disallow:.*\*/m);
    expect(robots).toContain(`Host: ${origin}`);
    expect(robots).toContain(`Sitemap: ${origin}/sitemap.xml`);
  });

  for (const locale of locales) {
    for (const variant of ["fullstack", "systems"]) {
      test(`/${locale}/print ${variant} excludes indexing and following`, async ({ page }) => {
        const response = await page.goto(`/${locale}/print?variant=${variant}`);
        expect(response?.status()).toBe(200);
        const robots = page.locator('meta[name="robots"]');
        await expect(robots).toHaveAttribute("content", /\bnoindex\b/);
        await expect(robots).toHaveAttribute("content", /\bnofollow\b/);
        await expect(robots).toHaveAttribute("content", /\bnocache\b/);
        await expect(page.locator("[data-cv-variant]")).toHaveAttribute("data-cv-variant", variant);
      });
    }
  }
});
