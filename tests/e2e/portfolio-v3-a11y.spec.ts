import AxeBuilder from "@axe-core/playwright";
import { expect, test } from "@playwright/test";
import type { Page, TestInfo } from "@playwright/test";
import { PROJECTS } from "../../content/projects";

/**
 * VE-PORTFOLIO-V3 T9: automated accessibility gate (WCAG 2.1 A/AA via axe-core).
 * Fails on serious or critical violations only; moderate/minor are reported as
 * annotations so they stay visible without blocking. Automated checks cover a subset
 * of WCAG: this is not a full conformance claim.
 */
const locales = ["en", "de", "es"] as const;
const WCAG_TAGS = ["wcag2a", "wcag2aa", "wcag21a", "wcag21aa"];

async function audit(page: Page, testInfo: TestInfo) {
  const results = await new AxeBuilder({ page }).withTags(WCAG_TAGS).analyze();
  const blocking = results.violations.filter((v) => v.impact === "serious" || v.impact === "critical");
  const advisory = results.violations.filter((v) => v.impact !== "serious" && v.impact !== "critical");
  if (advisory.length > 0) {
    testInfo.annotations.push({
      type: "a11y-advisory",
      description: advisory.map((v) => `${v.id} (${v.impact}, ${v.nodes.length})`).join("; "),
    });
  }
  const summary = blocking.map((v) => ({
    id: v.id,
    impact: v.impact,
    help: v.help,
    nodes: v.nodes.slice(0, 3).map((n) => n.target.join(" ")),
  }));
  expect(summary, JSON.stringify(summary, null, 2)).toEqual([]);
}

for (const locale of locales) {
  test(`${locale}: home has no serious or critical axe violations`, async ({ page }, testInfo) => {
    test.setTimeout(60_000); // axe on the full home page is slow when workers compete for CPU
    await page.goto(`/${locale}`);
    await page.waitForLoadState("networkidle");
    await audit(page, testInfo);
  });
}

test("en: project detail pages have no serious or critical axe violations", async ({ page }, testInfo) => {
  test.setTimeout(120_000);
  for (const project of PROJECTS) {
    await page.goto(`/en/projects/${project.slug}`);
    await page.waitForLoadState("networkidle");
    await audit(page, testInfo);
  }
});
