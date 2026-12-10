import { expect, test } from "@playwright/test";

test.describe("CV generator (PR B)", () => {
  test("print view renders each template with the chosen palette", async ({ page }) => {
    for (const template of ["ats", "modern", "executive"]) {
      await page.goto(`/en/print?variant=general&template=${template}&palette=navy`);
      const cv = page.locator(".cv");
      await expect(cv).toHaveClass(new RegExp(`cv-t-${template}`));
      await expect(cv).toHaveCSS("--cv-accent", "#1b3a6b");
      await expect(cv).toContainText("IT Systems Administrator & Full-Stack Developer");
    }
  });

  test("general profile groups projects under Systems and AI & automation", async ({ page }) => {
    await page.goto("/en/print?variant=general");
    await expect(page.locator(".cv .cv-group")).toHaveText(["Systems", "AI & automation"]);
    await expect(page.locator(".cv .cv-project")).toHaveCount(6);
  });

  test("photo can be switched off and invalid options fall back to defaults", async ({ page }) => {
    await page.goto("/en/print?photo=0&template=nope&palette=%3Cscript%3E&accent=red");
    await expect(page.locator(".cv .cv-photo")).toHaveCount(0);
    await expect(page.locator(".cv")).toHaveClass(/cv-t-ats/);
  });

  test("custom colour is applied and the CV stays within two pages", async ({ page }) => {
    await page.goto("/en/print?variant=fullstack&accent=%23101820");
    await expect(page.locator(".cv")).toHaveCSS("--cv-accent", "#101820");
    await expect.poll(async () => Number(await page.locator(".cv").getAttribute("data-cv-pages"))).toBeLessThanOrEqual(2);
  });

  for (const template of ["ats", "modern", "executive"]) {
    test(`general profile in the ${template} template stays within two pages`, async ({ page }) => {
      await page.goto(`/en/print?variant=general&template=${template}`);
      await expect.poll(async () => Number(await page.locator(".cv").getAttribute("data-cv-pages"))).toBeLessThanOrEqual(2);
    });
  }

  test("word download follows the chosen profile, template and palette", async ({ request }) => {
    for (const [variant, suffix] of [["general", "_General"], ["systems", "_Systems"], ["fullstack", ""]]) {
      const res = await request.get(`/api/download?format=word&locale=en&variant=${variant}&template=modern&palette=forest&photo=1&shape=circle`);
      expect(res.status()).toBe(200);
      expect(res.headers()["content-disposition"]).toContain(`Vidal_Renao_CV_EN${suffix}.docx`);
      const body = await res.body();
      expect(body.subarray(0, 2).toString()).toBe("PK");
      expect(body.length).toBeGreaterThan(20_000);
      // the portrait is cropped to a PNG; a plain image1.jpg means the shaping step fell back
      expect(body.includes("word/media/image1.png")).toBe(true);
    }
  });

  test("word download ignores invalid options and rejects unknown languages", async ({ request }) => {
    expect((await request.get("/api/download?format=word&locale=en&template=nope&palette=x&accent=red&shape=%3C")).status()).toBe(200);
    expect((await request.get("/api/download?format=word&locale=fr")).status()).toBe(400);
  });

  test("/cv is not indexable and shows the preview", async ({ page }) => {
    await page.goto("/de/cv");
    await expect(page.locator('meta[name="robots"]')).toHaveAttribute("content", /noindex/);
    await expect(page.locator("iframe")).toHaveAttribute("src", /\/de\/print\?.*preview=1/);
  });
});
