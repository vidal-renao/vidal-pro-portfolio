import { expect, test } from "@playwright/test";

const NOTICE = {
  en: "cookie-free visit statistics",
  de: "cookiefreie Besuchsstatistik",
  es: "sin cookies",
} as const;

for (const [locale, text] of Object.entries(NOTICE)) {
  test(`footer discloses the cookie-free statistics in ${locale}`, async ({ page }) => {
    await page.goto(`/${locale}`);
    await expect(page.locator("[data-footer-analytics]")).toContainText(text);
  });
}

test("no statistics script is requested outside production deployments", async ({ page }) => {
  const requests: string[] = [];
  page.on("request", (r) => requests.push(r.url()));
  await page.goto("/en");
  await page.waitForLoadState("networkidle");
  expect(requests.filter((u) => u.includes("/_vercel/insights"))).toHaveLength(0);
});
