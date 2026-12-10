import { expect, test } from "@playwright/test";

/**
 * VE-PORTFOLIO-V3 T9: /favicon.ico must carry the VE mark, not the Create Next App default.
 * The head declares the .ico before the SVG and PNG icons, so browsers that prefer it would show it.
 */
test("favicon.ico shows the VE mark on a dark tile", async ({ page }) => {
  await page.goto("/en");
  const href = await page.locator('link[rel="icon"][type="image/x-icon"]').getAttribute("href");
  expect(href, "the head declares an .ico icon").toBeTruthy();

  const response = await page.request.get(href!);
  expect(response.status()).toBe(200);
  const body = await response.body();
  expect([...body.subarray(0, 4)], "ICO header").toEqual([0, 0, 1, 0]);

  const brandPixels = await page.evaluate(async (url) => {
    const blob = await (await fetch(url)).blob();
    const bitmap = await createImageBitmap(blob);
    const canvas = new OffscreenCanvas(bitmap.width, bitmap.height);
    const ctx = canvas.getContext("2d")!;
    ctx.drawImage(bitmap, 0, 0);
    const { data } = ctx.getImageData(0, 0, bitmap.width, bitmap.height);
    let blue = 0;
    for (let i = 0; i < data.length; i += 4) if (data[i + 3] > 200 && data[i + 2] > 200 && data[i] < 90) blue++;
    return blue;
  }, href!);
  // The default Next.js icon has no blue pixels; the VE mark gradient does.
  expect(brandPixels).toBeGreaterThan(0);
});
