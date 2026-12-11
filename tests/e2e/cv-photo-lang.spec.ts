import { expect, test } from "@playwright/test";

test.describe("CV photo options and compact language control", () => {
  test("print view applies shape, border, colour, tone and framing", async ({ page }) => {
    await page.goto("/en/print?shape=square&border=thin&borderColor=%23ff0000&photoTone=mono&photoFocus=center");
    const photo = page.locator(".cv .cv-photo");
    await expect(photo).toHaveClass(/is-square/);
    await expect(photo).toHaveClass(/is-mono/);
    await expect(photo).toHaveClass(/is-center/);
    await expect(photo).toHaveCSS("border-top-width", "2px");
    await expect(photo).toHaveCSS("border-top-color", "rgb(255, 0, 0)");
  });

  test("no border and old shape values", async ({ page }) => {
    await page.goto("/en/print?shape=rect&border=none");
    const photo = page.locator(".cv .cv-photo");
    await expect(photo).toHaveClass(/is-rounded/);
    await expect(photo).toHaveCSS("border-top-width", "0px");
  });

  test("Word download accepts every photo option", async ({ request }) => {
    for (const q of ["shape=circle&border=medium&borderColor=accent", "shape=rounded&border=none&photoTone=mono", "shape=square&border=thin&borderColor=%2300aa55&photoFocus=center"]) {
      const res = await request.get(`/api/download?format=word&locale=en&photo=1&${q}`);
      expect(res.status()).toBe(200);
      expect((await res.body()).subarray(0, 2).toString()).toBe("PK");
    }
  });

  test("generator: compact DE EN ES control and photo controls drive the URL", async ({ page }) => {
    await page.goto("/en/cv");
    const lang = page.locator("[data-cv-lang]");
    await expect(lang.getByRole("button")).toHaveCount(3);
    await expect(lang.getByRole("button", { name: "Deutsch" })).toHaveText("de");
    const box = await lang.getByRole("button", { name: "English" }).boundingBox();
    expect(box?.height ?? 0).toBeGreaterThanOrEqual(44);
    await lang.getByRole("button", { name: "Deutsch" }).click();
    await expect(page).toHaveURL(/lang=de/);
    const controls = page.locator("[data-cv-photo-controls]");
    await controls.getByRole("button", { name: "Square" }).click();
    await controls.getByRole("button", { name: "Thin" }).click();
    await controls.getByRole("button", { name: "Black & white" }).click();
    await expect(page).toHaveURL(/shape=square/);
    await expect(page).toHaveURL(/border=thin/);
    await expect(page).toHaveURL(/photoTone=mono/);
    await controls.getByRole("button", { name: "None", exact: true }).click();
    await expect(controls.getByRole("group", { name: "Border colour" })).toHaveCount(0);
  });
});

test.describe("CV header, density and new templates", () => {
  test("print view reflects template, header and density", async ({ page }) => {
    const cases: Array<[string, string, string]> = [
      ["template=classic", "classic", "line"],
      ["template=minimal", "minimal", "none"],
      ["template=executive&header=none", "executive", "none"],
      ["template=ats&header=band", "ats", "band"],
      ["template=modern&header=none", "minimal", "none"],
    ];
    for (const [query, template, header] of cases) {
      await page.goto(`/en/print?variant=general&${query}`);
      const cv = page.locator(".cv");
      await expect(cv).toHaveAttribute("data-cv-template", template);
      await expect(cv).toHaveAttribute("data-cv-header", header);
      await expect(cv).toContainText("IT Systems Administrator & Full-Stack Developer");
    }
    await page.goto("/en/print?density=compact");
    await expect(page.locator(".cv")).toHaveClass(/cv-compact/);
    await expect.poll(async () => Number(await page.locator(".cv").getAttribute("data-cv-pages"))).toBeLessThanOrEqual(2);
  });

  test("Word download works for every template and header", async ({ request }) => {
    for (const q of ["template=classic", "template=minimal", "template=executive&header=none", "template=ats&header=band", "template=modern&header=none&density=compact"]) {
      const res = await request.get(`/api/download?format=word&locale=en&${q}`);
      expect(res.status()).toBe(200);
      expect((await res.body()).subarray(0, 2).toString()).toBe("PK");
    }
  });

  test("generator: header and density controls drive the URL; modern offers only auto and none", async ({ page }) => {
    await page.goto("/en/cv");
    const header = page.locator("[data-cv-header-controls]");
    await expect(header.getByRole("button")).toHaveCount(4);
    await header.getByRole("button", { name: "Band" }).click();
    await expect(page).toHaveURL(/header=band/);
    await page.getByRole("button", { name: "Compact" }).click();
    await expect(page).toHaveURL(/density=compact/);
    await page.getByRole("button", { name: "Minimal (no header)" }).click();
    await expect(page).toHaveURL(/template=minimal/);
    await page.getByRole("button", { name: "Modern (sidebar)" }).click();
    await expect(header.getByRole("button")).toHaveCount(2);
  });
});
