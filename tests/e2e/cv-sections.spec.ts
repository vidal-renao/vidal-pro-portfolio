import { expect, test } from "@playwright/test";

const titles = (page: import("@playwright/test").Page) => page.locator(".cv h2.cv-bar").allTextContents();

test.describe("CV sections: visibility, order and memory", () => {
  test("print view shows only the chosen sections in the chosen order", async ({ page }) => {
    await page.goto("/en/print?sections=experience,profile,languages");
    const t = (await titles(page)).map((s) => s.toLowerCase());
    expect(t).toHaveLength(3);
    expect(t[0]).toContain("experience");
    expect(t[1]).toContain("profile");
    expect(t[2]).toContain("language");
  });

  test("invalid or repeated sections never break the page", async ({ page }) => {
    for (const q of ["sections=foo", "sections=languages", "sections=a&sections=b", "sections="]) {
      const res = await page.goto(`/en/print?${q}`);
      expect(res?.status()).toBe(200);
      expect((await titles(page)).length).toBeGreaterThanOrEqual(6);
    }
  });

  test("modern: order applies to the main column, hidden sidebar sections disappear", async ({ page }) => {
    await page.goto("/en/print?template=modern&sections=experience,profile,languages");
    expect(await page.locator(".cv-main h2.cv-bar").count()).toBe(2);
    expect(await page.locator(".cv-aside h2.cv-bar").count()).toBe(1);
  });

  test("Word download accepts sections", async ({ request }) => {
    const res = await request.get("/api/download?format=word&locale=en&sections=experience,profile");
    expect(res.status()).toBe(200);
    expect((await res.body()).subarray(0, 2).toString()).toBe("PK");
  });

  test("generator: toggle, reorder, protect the last content section, remember and reset", async ({ page }) => {
    await page.goto("/en/cv");
    const list = page.locator("[data-cv-sections]");
    await list.locator('[data-cv-section="languages"] button').first().click();
    await expect(page).toHaveURL(/sections=/);
    await expect(page).not.toHaveURL(/sections=[^&]*languages/);
    await list.locator('[data-cv-section="experience"] [data-cv-up]').click();
    await expect(page).toHaveURL(/sections=[^&]*experience%2Cprojects|sections=[^&]*experience,projects/);
    // the last of profile/experience cannot be switched off
    await list.locator('[data-cv-section="profile"] button').first().click();
    await expect(list.locator('[data-cv-section="experience"] button').first()).toHaveAttribute("aria-disabled", "true");
    // aria-disabled buttons are not "enabled" for Playwright, so force the click: it must stay a no-op
    await list.locator('[data-cv-section="experience"] button').first().click({ force: true });
    await expect(list.locator('[data-cv-section="experience"]')).toHaveAttribute("data-on", "true");
    // remembered: a plain /cv restores the choices; the URL wins when it carries options
    await page.goto("/en/cv");
    await expect(list.locator('[data-cv-section="languages"]')).toHaveAttribute("data-on", "false");
    await page.goto("/en/cv?template=minimal");
    await expect(list.locator('[data-cv-section="languages"]')).toHaveAttribute("data-on", "true");
    // reset clears everything
    await page.locator("[data-cv-reset]").click();
    await page.goto("/en/cv");
    await expect(list.locator('[data-cv-section="languages"]')).toHaveAttribute("data-on", "true");
  });
});
