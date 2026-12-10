import { expect, test } from "@playwright/test";
import { PROJECTS } from "../../content/projects";

/** VE-PORTFOLIO-V3 T7: the project screenshot is the LCP element on detail pages, so it must be fetched with high priority (RF-FE-02). */
for (const project of PROJECTS.filter((p) => p.image)) {
  test(`${project.slug}: screenshot and its preload use fetchpriority=high`, async ({ page }) => {
    await page.goto(`/en/projects/${project.slug}`);
    const file = encodeURIComponent(project.image as string);
    const screenshot = page.locator(`main article img[src*="${file}"]`).first();
    await expect(screenshot).toHaveAttribute("fetchpriority", "high");
    await expect(screenshot).not.toHaveAttribute("loading", "lazy");
    await expect(page.locator('head link[rel="preload"][as="image"]').first()).toHaveAttribute("fetchpriority", "high");
  });
}
