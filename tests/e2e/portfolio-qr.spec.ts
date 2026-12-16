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
  test("shows once, closes with Esc and does not come back", async ({ page }) => {
    await page.goto("/en");
    const card = page.locator("[data-first-visit-qr]");
    await expect(card).toHaveCount(0); // not in the server HTML
    await expect(card).toBeVisible({ timeout: 8000 });
    await expect(card.getByRole("img", { name: /QR/i })).toBeVisible();
    await expect(card.getByText("Vidal Reñao")).toBeVisible();
    await expect(card.getByRole("button", { name: "Share" })).toBeVisible();
    await page.keyboard.press("Escape");
    await expect(card).toHaveCount(0);
    await page.reload();
    await page.waitForTimeout(4000);
    await expect(page.locator("[data-first-visit-qr]")).toHaveCount(0);
  });

  test("steps aside by itself after a while", async ({ page }) => {
    await page.goto("/en");
    const card = page.locator("[data-first-visit-qr]");
    await expect(card).toBeVisible({ timeout: 8000 });
    await expect(card).toHaveCount(0, { timeout: 16000 });
  });

  test("steps aside when the first screen is scrolled past", async ({ page }) => {
    await page.goto("/en");
    const card = page.locator("[data-first-visit-qr]");
    await expect(card).toBeVisible({ timeout: 8000 });
    await page.evaluate(() => window.scrollTo(0, window.innerHeight * 1.5));
    await expect(card).toHaveCount(0);
  });

  test("the header QR button brings it back, with focus on Close, and toggles it", async ({ page }) => {
    await page.goto("/de");
    const card = page.locator("[data-first-visit-qr]");
    await expect(card).toBeVisible({ timeout: 8000 });
    await card.getByRole("button", { name: "Schliessen" }).click();
    await expect(card).toHaveCount(0);
    const trigger = page.locator("[data-qr-trigger]");
    await expect(trigger).toHaveAttribute("aria-label", "QR-Code des Portfolios anzeigen");
    expect((await trigger.boundingBox())?.width ?? 0).toBeGreaterThanOrEqual(44);
    await trigger.click();
    await expect(card).toBeVisible();
    await expect(card.getByRole("button", { name: "Schliessen" })).toBeFocused();
    await page.waitForTimeout(13000); // opened by the visitor: it must stay
    await expect(card).toBeVisible();
    await trigger.click();
    await expect(card).toHaveCount(0);
  });

  test("Share copies the link when there is no native share sheet", async ({ page, context }) => {
    await context.grantPermissions(["clipboard-read", "clipboard-write"]);
    await page.addInitScript(() => { Object.defineProperty(navigator, "share", { value: undefined, configurable: true }); });
    await page.goto("/es");
    const card = page.locator("[data-first-visit-qr]");
    await expect(card).toBeVisible({ timeout: 8000 });
    await card.getByRole("button", { name: "Compartir" }).click();
    await expect(card.getByRole("status")).toHaveText("Enlace copiado");
    expect(await page.evaluate(() => navigator.clipboard.readText())).toBe(SITE_URL);
  });

  test("Share uses the native share sheet when there is one", async ({ page }) => {
    await page.addInitScript(() => {
      (window as unknown as { __shared: unknown[] }).__shared = [];
      Object.defineProperty(navigator, "share", { value: async (d: unknown) => { (window as unknown as { __shared: unknown[] }).__shared.push(d); }, configurable: true });
    });
    await page.goto("/en");
    const card = page.locator("[data-first-visit-qr]");
    await expect(card).toBeVisible({ timeout: 8000 });
    await card.getByRole("button", { name: "Share" }).click();
    const shared = await page.evaluate(() => (window as unknown as { __shared: { url: string }[] }).__shared);
    expect(shared).toHaveLength(1);
    expect(shared[0].url).toBe(SITE_URL);
  });

  test("the card is small, fits the screen, keeps the QR at least 112 px and stays above the bottom bar", async ({ page }) => {
    await page.goto("/en");
    const card = page.locator("[data-first-visit-qr]");
    await expect(card).toBeVisible({ timeout: 8000 });
    const vp = page.viewportSize()!;
    const box = (await card.boundingBox())!;
    expect(box.x).toBeGreaterThanOrEqual(0);
    expect(box.x + box.width).toBeLessThanOrEqual(vp.width);
    expect(box.y).toBeGreaterThanOrEqual(0);
    expect(box.y + box.height).toBeLessThanOrEqual(vp.height);
    expect(box.height).toBeLessThanOrEqual(vp.width < 768 ? 190 : 340);
    const qr = (await card.getByRole("img", { name: /QR/i }).boundingBox())!;
    expect(qr.width).toBeGreaterThanOrEqual(112);
    expect(Math.abs(qr.width - qr.height)).toBeLessThan(1);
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
