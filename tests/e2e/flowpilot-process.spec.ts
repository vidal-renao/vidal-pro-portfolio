import { expect, test } from "@playwright/test";
import en from "../../messages/en.json";
import de from "../../messages/de.json";
import es from "../../messages/es.json";

const messages = { en, de, es };
const locales = ["en", "de", "es"] as const;

for (const locale of locales) {
  test(`${locale}: the FlowPilot AI page shows how it was built`, async ({ page }) => {
    const process = messages[locale].projects.items["flowpilot-ai"].process;
    const response = await page.goto(`/${locale}/projects/flowpilot-ai`);
    expect(response?.status()).toBe(200);
    const section = page.locator("[data-project-process]");
    await expect(section).toHaveCount(1);
    await expect(section.locator("h2")).toHaveText(process.title);
    await expect(section.locator("ol > li")).toHaveCount(5);
    await expect(section.locator("ol > li h3")).toHaveText(process.steps.map((s) => s.title));
    await expect(section).toContainText("Docker Desktop");
    await expect(section).toContainText("n8n");
    await expect(page.locator("main")).not.toContainText(/k3s|kubernetes/i);
  });

  test(`${locale}: other project pages have no process section`, async ({ page }) => {
    for (const slug of ["helpdesk-ai", "jobpilot-ai"]) {
      await page.goto(`/${locale}/projects/${slug}`);
      await expect(page.locator("[data-project-process]")).toHaveCount(0);
    }
  });
}

test("the process section does not overflow a 320 px screen", async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 640 });
  await page.goto("/en/projects/flowpilot-ai");
  const section = page.locator("[data-project-process]");
  await expect(section).toBeVisible();
  const overflow = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
  expect(overflow).toBeLessThanOrEqual(0);
});
