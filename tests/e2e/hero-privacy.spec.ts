import { expect, test } from "@playwright/test";

const YEARS = { en: "years in IT", de: "Jahre in der IT", es: "años en IT" } as const;

for (const [locale, label] of Object.entries(YEARS)) {
  test(`hero leads with verifiable proof in ${locale}`, async ({ page }) => {
    await page.goto(`/${locale}`);
    const hero = page.locator("#top [data-ux-v3-hero]");
    await expect(hero.locator("[data-hero-stack]")).toContainText("Microsoft 365");
    const stats = hero.locator("dl > div");
    await expect(stats).toHaveCount(3);
    await expect(stats.first()).toContainText("7+");
    await expect(stats.first()).toContainText(label);
  });

  test(`privacy page is reachable from the footer in ${locale}`, async ({ page }) => {
    await page.goto(`/${locale}`);
    await page.locator("footer [data-footer-privacy]").click();
    await expect(page).toHaveURL(new RegExp(`/${locale}/privacy$`));
    await expect(page.locator("h1")).toBeVisible();
    const text = await page.locator("main").innerText();
    expect(text).toContain("Vercel");
    expect(text).toContain("Formspree");
    expect(text).toContain("vidalrenao.lab@outlook.com");
  });
}

test("privacy pages are in the sitemap", async ({ request }) => {
  const xml = await (await request.get("/sitemap.xml")).text();
  for (const l of ["en", "de", "es"]) expect(xml).toContain(`/${l}/privacy`);
});
