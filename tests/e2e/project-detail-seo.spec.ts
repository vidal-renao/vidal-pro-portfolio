import { expect, test } from "@playwright/test";
import { PROJECTS } from "../../content/projects";
import { SITE } from "../../content/site";
import en from "../../messages/en.json";
import de from "../../messages/de.json";
import es from "../../messages/es.json";

const messages = { en, de, es };
const locales = ["en", "de", "es"] as const;
const cases = ["helpdesk-ai", "m365-lab", "flowpilot-ai", "dnamar", "naturae"] as const;

for (const locale of locales) {
  test(`${locale}: every declared project route is available`, async ({ request }) => {
    for (const { slug } of PROJECTS) {
      const response = await request.get(`/${locale}/projects/${slug}`);
      expect(response.status(), slug).toBe(200);
      expect(await response.text()).not.toMatch(/<meta[^>]+name="robots"[^>]+noindex/);
    }
  });

  for (const slug of cases) {
    test(`${locale}/${slug}: truthful content, metadata, structured data and responsive links`, async ({ page }) => {
      const project = PROJECTS.find((item) => item.slug === slug)!;
      const copy = messages[locale].projects.items[slug];
      const canonical = `${SITE.url}/${locale}/projects/${slug}`;
      const response = await page.goto(`/${locale}/projects/${slug}`);
      expect(response?.status()).toBe(200);
      await expect(page.locator("h1")).toHaveText(copy.title);
      await expect(page).toHaveTitle(`${copy.title} — Vidal Reñao | VIDAL ECOSYSTEM`);
      await expect(page.locator('meta[name="description"]')).toHaveAttribute("content", copy.summary);
      await expect(page.locator('link[rel="canonical"]')).toHaveAttribute("href", canonical);
      for (const lang of locales) {
        await expect(page.locator(`link[rel="alternate"][hreflang="${lang}"]`)).toHaveAttribute("href", `${SITE.url}/${lang}/projects/${slug}`);
      }
      await expect(page.locator('link[hreflang="x-default"]')).toHaveAttribute("href", `${SITE.url}/en/projects/${slug}`);
      for (const [selector, fallback] of [["meta[property='og:image']", "opengraph-image"], ["meta[name='twitter:image']", "twitter-image"]]) {
        const image = page.locator(selector);
        await expect(image).toHaveCount(1);
        const value = await image.getAttribute("content");
        expect(new URL(value!).pathname).toBe(project.image ?? `/${locale}/${fallback}`);
      }
      await expect(page.locator('meta[property="og:url"]')).toHaveAttribute("content", canonical);
      await expect(page.locator("[data-project-highlights] > li")).toHaveText(copy.highlights);
      await expect(page.locator("[data-project-stack] > li")).toHaveText(project.stack);
      await expect(page.locator("[data-project-status]")).toHaveText(messages[locale].ui.projects.status[project.status]);
      await expect(page.locator("main [data-project-bridge]")).toHaveCount(project.bridge ? 1 : 0);
      const screenshot = page.locator("main img");
      await expect(screenshot).toHaveCount(project.image ? 1 : 0);
      if (project.image) {
        await expect(screenshot).toHaveAttribute("alt", new RegExp(copy.title.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")));
        await expect(screenshot).toBeVisible();
      }
      const nodes: Array<Record<string, unknown>> = (await page.locator('script[type="application/ld+json"]').allTextContents())
        .flatMap((text) => JSON.parse(text)["@graph"]);
      const type = project.status === "lab" || project.categories.includes("client") ? "CreativeWork" : "SoftwareApplication";
      const entity = nodes.find((node) => node["@type"] === type);
      expect(entity).toMatchObject({ name: copy.title, description: copy.summary, inLanguage: locale, url: project.url, author: { "@id": `${SITE.url}/#person` }, keywords: project.stack });
      if (type === "SoftwareApplication") expect(entity?.applicationCategory).toBeTruthy();
      else expect(entity).not.toHaveProperty("applicationCategory");
      expect(nodes.find((node) => node["@type"] === "BreadcrumbList")).toMatchObject({
        itemListElement: [
          { "@type": "ListItem", position: 1, item: `${SITE.url}/${locale}` },
          { "@type": "ListItem", position: 2, item: `${SITE.url}/${locale}#projects` },
          { "@type": "ListItem", position: 3, item: canonical, name: copy.title },
        ],
      });
      const external = page.locator("main a[target='_blank']");
      await expect(external).toHaveCount(project.repo ? 2 : 1);
      for (const link of await external.all()) {
        await expect(link).toHaveAttribute("rel", "noopener noreferrer");
        expect([project.url, project.repo]).toContain(await link.getAttribute("href"));
      }
      await expect(page.locator("[data-project-contact]")).toHaveAttribute("href", `/${locale}#contact`);
      await expect(page.locator("[data-back-to-projects]")).toHaveAttribute("href", `/${locale}#projects`);
      for (const link of await page.locator("footer [data-footer-explore] a").all()) {
        expect(await link.getAttribute("href")).toMatch(new RegExp(`^/${locale}#`));
      }
      expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBeLessThanOrEqual(0);
    });
  }

  test(`${locale}: cards preserve external links and expose localized detail links`, async ({ page }) => {
    await page.goto(`/${locale}`);
    const links = page.locator('#projects h3 a');
    await expect(links).toHaveCount(PROJECTS.length);
    for (const project of PROJECTS) {
      await expect(page.locator(`#projects h3 a[href="/${locale}/projects/${project.slug}"]`)).toHaveCount(1);
    }
    await links.first().click();
    await expect(page).toHaveURL(new RegExp(`/${locale}/projects/helpdesk-ai$`));
  });
}

test("detail navigation supports keyboard, home sections and language changes", async ({ page, isMobile }) => {
  await page.goto("/en/projects/helpdesk-ai");
  await page.keyboard.press("Tab");
  await expect(page.locator('a[href="#main"]')).toBeFocused();
  await page.keyboard.press("Enter");
  const languageSwitch = isMobile
    ? page.locator("#mobile-nav [data-language-switch]")
    : page.locator("header [data-language-switch]").first();
  if (isMobile) await page.locator("[data-mobile-menu-trigger]").click();
  const nav = isMobile ? page.locator("#mobile-nav") : page.locator("[data-header-primary]");
  await expect(nav.locator('a[href="/en#projects"]')).toBeVisible();
  await languageSwitch.locator("summary").focus();
  await page.keyboard.press("Enter");
  const german = languageSwitch.locator('a[lang="de"]');
  await expect(german).toHaveAttribute("href", "/de/projects/helpdesk-ai");
  await german.focus();
  await page.keyboard.press("Enter");
  await expect(page).toHaveURL(/\/de\/projects\/helpdesk-ai$/);
  await page.locator("[data-back-to-projects]").click();
  await expect(page).toHaveURL(/\/de#projects$/);
});

for (const path of ["/en/projects/non-existent-slug", "/fr/projects/helpdesk-ai"]) {
  test(`invalid detail returns HTTP 404: ${path}`, async ({ request }) => {
    expect((await request.get(path)).status()).toBe(404);
  });
}
