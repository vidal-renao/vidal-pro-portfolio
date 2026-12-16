import { expect, test } from "@playwright/test";

const SITE_URL = "https://vidal-pro-portfolio.vercel.app";
const CAPTIONS: Record<string, string> = { en: "Scan to open the portfolio", de: "Scannen, um das Portfolio zu öffnen", es: "Escanea para abrir el portfolio" };

for (const locale of ["en", "de", "es"]) {
  test.describe(`QR portfolio (${locale})`, () => {
    test("the contact section shows the QR, its caption and both downloads", async ({ page }) => {
      await page.goto(`/${locale}`);
      const box = page.locator("#contact").getByRole("img", { name: /QR/i });
      await expect(box).toBeVisible();
      const size = await box.boundingBox();
      expect(size?.width ?? 0).toBeGreaterThanOrEqual(176);
      await expect(page.locator("#contact").getByText(CAPTIONS[locale], { exact: true })).toBeVisible();
      const svg = page.locator("#contact a[download$='.svg']");
      const png = page.locator("#contact a[download$='.png']");
      await expect(svg).toHaveAttribute("download", "vidal-ecosystem-portfolio-qr.svg");
      await expect(png).toHaveAttribute("download", "vidal-ecosystem-portfolio-qr.png");
      expect((await svg.boundingBox())?.height ?? 0).toBeGreaterThanOrEqual(44);
      expect(await png.getAttribute("href")).toMatch(/^data:image\/png;base64,/);
    });

    test("the public page lists languages without levels", async ({ page }) => {
      await page.goto(`/${locale}`);
      const text = await page.locator("#skills").innerText();
      expect(text).not.toMatch(/\bC1\b|\bB2\b|\bA2\b/);
      const credentials = await page.locator("#credentials").innerText();
      expect(credentials).not.toMatch(/B2\.1|B2\.2/);
      expect(credentials).toContain("ECAP Basel");
    });
  });
}

test.describe("first-visit QR card", () => {
  test("shows once, closes with Esc and the button, and does not come back", async ({ page, isMobile }) => {
    await page.goto("/en");
    const card = page.locator("[data-first-visit-qr]");
    await expect(card).toHaveCount(0); // not in the server HTML
    await expect(card).toBeVisible({ timeout: 8000 });
    if (isMobile) {
      await card.getByRole("button", { name: /open the portfolio qr/i }).click();
    }
    await expect(card.getByRole("img", { name: /QR/i })).toBeVisible();
    await page.keyboard.press("Escape");
    await expect(card).toHaveCount(0);
    await page.reload();
    await page.waitForTimeout(4000);
    await expect(page.locator("[data-first-visit-qr]")).toHaveCount(0);
  });

  test("the close button works", async ({ page, isMobile }) => {
    await page.goto("/de");
    const card = page.locator("[data-first-visit-qr]");
    await expect(card).toBeVisible({ timeout: 8000 });
    if (isMobile) await card.getByRole("button", { name: /QR-Code/i }).first().click();
    await card.getByRole("button", { name: "Schliessen" }).click();
    await expect(card).toHaveCount(0);
  });

  for (const path of ["/en/cv", "/en/privacy"]) {
    test(`never appears on ${path}`, async ({ page }) => {
      await page.goto(path);
      await page.waitForTimeout(4500);
      await expect(page.locator("[data-first-visit-qr]")).toHaveCount(0);
    });
  }

  test("an unusable storage never shows the card", async ({ page }) => {
    await page.addInitScript(() => {
      Object.defineProperty(window, "localStorage", { get() { throw new Error("denied"); } });
    });
    await page.goto("/en");
    await page.waitForTimeout(4500);
    await expect(page.locator("[data-first-visit-qr]")).toHaveCount(0);
  });

  test("the QR encodes the portfolio address only", async ({ page }) => {
    await page.goto("/en");
    const href = await page.locator("#contact a[download$='.svg']").getAttribute("href");
    expect(href?.startsWith("data:image/svg+xml")).toBe(true);
    expect(await page.locator("#contact").innerText()).toContain(SITE_URL.replace("https://", ""));
  });
});
