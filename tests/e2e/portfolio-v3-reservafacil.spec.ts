import { expect, test } from "@playwright/test";
import { PROJECTS, countsAsProject, isCreativeWork } from "../../content/projects";
import en from "../../messages/en.json";
import de from "../../messages/de.json";
import es from "../../messages/es.json";

/** VE-PORTFOLIO-V3 T3: ReservaFacil card (RF-PRJ-02). Only verified claims: no booking feature is implemented yet. */
const locales = ["en", "de", "es"] as const;
const messages = { en, de, es };
const reservafacil = PROJECTS.find((p) => p.slug === "reservafacil");

test.describe("ReservaFacil data", () => {
  test("is listed as in development with its public site and repository", () => {
    expect(reservafacil).toBeDefined();
    expect(reservafacil!.status).toBe("in-development");
    expect(reservafacil!.url).toBe("https://reservafacil-sigma.vercel.app");
    expect(reservafacil!.repo).toBe("https://github.com/vidal-renao/reservafacil");
    expect(reservafacil!.featured).toBeFalsy();
    expect(reservafacil!.image).toBeNull();
  });

  test("is a CreativeWork and does not count in the hero project statistic", () => {
    expect(isCreativeWork(reservafacil!)).toBe(true);
    expect(countsAsProject(reservafacil!)).toBe(false);
  });
});

for (const locale of locales) {
  test.describe(`${locale}: ReservaFacil copy`, () => {
    const item = (messages[locale].projects.items as Record<string, { title: string; summary: string; highlights: string[] }>)["reservafacil"];

    test("has title, summary and highlights", () => {
      expect(item).toBeDefined();
      expect(item.title).toContain("ReservaF");
      expect(item.summary.length).toBeGreaterThan(40);
      expect(item.highlights.length).toBeGreaterThanOrEqual(2);
    });

    test("states that bookings are not implemented and never claims production", () => {
      const text = [item.summary, ...item.highlights].join(" ");
      expect(text).toMatch(/not (yet )?implemented|noch nicht (umgesetzt|implementiert)|(todav[ií]a|a[uú]n) no (est[aá] )?implementad/i);
      expect(text).not.toMatch(/in production|live in|Produktion|producci[oó]n|en producci/i);
    });

    test("detail page renders with CreativeWork structured data and honest status", async ({ request, page }) => {
      const response = await request.get(`/${locale}/projects/reservafacil`);
      expect(response.status()).toBe(200);
      await page.goto(`/${locale}/projects/reservafacil`);
      const ld = (await page.locator('script[type="application/ld+json"]').allTextContents()).join("\n");
      expect(ld).toContain("CreativeWork");
      expect(ld).not.toContain("SoftwareApplication");
      await expect(page.locator('a[href="https://github.com/vidal-renao/reservafacil"]').first()).toHaveAttribute("target", "_blank");
    });

    test("is in the sitemap", async ({ request }) => {
      const sitemap = await (await request.get("/sitemap.xml")).text();
      expect(sitemap).toContain(`/${locale}/projects/reservafacil`);
    });
  });
}
