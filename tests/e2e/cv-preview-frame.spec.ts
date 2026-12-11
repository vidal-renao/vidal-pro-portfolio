import { expect, test } from "@playwright/test";

test("only the print page may be framed, and only by this site", async ({ request }) => {
  const print = (await request.get("/en/print?variant=general")).headers();
  expect(print["content-security-policy"]).toContain("frame-ancestors 'self'");
  expect(print["x-frame-options"]).toBe("SAMEORIGIN");
  const home = (await request.get("/en")).headers();
  expect(home["content-security-policy"]).toContain("frame-ancestors 'none'");
  expect(home["content-security-policy"]).toContain("frame-src 'self'");
  expect(home["x-frame-options"]).toBe("DENY");
});

for (const locale of ["en", "de", "es"]) {
  test(`the CV preview iframe actually renders in ${locale}`, async ({ page }) => {
    await page.goto(`/${locale}/cv`);
    const frame = page.frameLocator("iframe");
    await expect(frame.locator("body")).toContainText("Vidal", { timeout: 15000 });
  });
}
