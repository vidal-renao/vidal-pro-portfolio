import { expect, test } from "@playwright/test";
import { SITE } from "../../content/site";
import { PROJECTS } from "../../content/projects";
import en from "../../messages/en.json";
import de from "../../messages/de.json";
import es from "../../messages/es.json";

/** VE-PORTFOLIO-V3 T5: ItemList structured data on the home page (RF-SEO-02). */
const locales = ["en", "de", "es"] as const;
const messages = { en, de, es };

for (const locale of locales) {
  test(`${locale}: home exposes an ItemList with every project`, async ({ page }) => {
    await page.goto(`/${locale}`);
    const blocks = await page.locator('script[type="application/ld+json"]').allTextContents();
    const lists = blocks
      .map((raw) => JSON.parse(raw) as Record<string, unknown>)
      .flatMap((node) => (Array.isArray(node["@graph"]) ? (node["@graph"] as Record<string, unknown>[]) : [node]))
      .filter((node) => node["@type"] === "ItemList");
    expect(lists).toHaveLength(1);

    const items = lists[0].itemListElement as { "@type": string; position: number; url: string; name: string }[];
    expect(items).toHaveLength(PROJECTS.length);
    const titles = messages[locale].projects.items as Record<string, { title: string }>;
    items.forEach((item, index) => {
      const project = PROJECTS[index];
      expect(item["@type"]).toBe("ListItem");
      expect(item.position).toBe(index + 1);
      expect(item.url).toBe(`${SITE.url}/${locale}/projects/${project.slug}`);
      expect(item.name).toBe(titles[project.slug].title);
    });
  });
}

test("project detail pages keep a single structured-data graph without ItemList", async ({ page }) => {
  await page.goto("/en/projects/helpdesk-ai");
  const ld = (await page.locator('script[type="application/ld+json"]').allTextContents()).join("\n");
  expect(ld).not.toContain("ItemList");
});
