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
