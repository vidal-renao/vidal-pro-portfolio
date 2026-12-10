import { expect, test } from "@playwright/test";

/** VE-PORTFOLIO-V3 T6: no layout shift in the hero (RF-FE-01). Target: CLS < 0.1 on the home page. */
interface ShiftSource {
  node: string;
  previous: string;
  current: string;
}
interface Shift {
  value: number;
  sources: ShiftSource[];
}

for (const locale of ["en", "de", "es"] as const) {
  test(`${locale}: home has a cumulative layout shift below 0.1`, async ({ page }) => {
    await page.addInitScript(() => {
      const shifts: Shift[] = [];
      (window as unknown as { __shifts: Shift[] }).__shifts = shifts;
      const describe = (node: Node | null): string => {
        if (!(node instanceof Element)) return "(unknown)";
        const cls = typeof node.className === "string" ? node.className.split(/\s+/).slice(0, 3).join(".") : "";
        return `${node.tagName.toLowerCase()}${cls ? `.${cls}` : ""}`;
      };
      const rect = (r: DOMRectReadOnly) => `${Math.round(r.x)},${Math.round(r.y)} ${Math.round(r.width)}x${Math.round(r.height)}`;
      new PerformanceObserver((list) => {
        for (const entry of list.getEntries() as unknown as Array<{ value: number; hadRecentInput: boolean; sources: Array<{ node: Node | null; previousRect: DOMRectReadOnly; currentRect: DOMRectReadOnly }> }>) {
          if (entry.hadRecentInput) continue;
          shifts.push({ value: entry.value, sources: entry.sources.map((s) => ({ node: describe(s.node), previous: rect(s.previousRect), current: rect(s.currentRect) })) });
        }
      }).observe({ type: "layout-shift", buffered: true });
    });

    // Lighthouse (throttled) paints before the web font arrives, then swaps it in. Delay fonts to reproduce that order.
    await page.route("**/*.woff2", async (route) => {
      await new Promise((resolve) => setTimeout(resolve, 800));
      await route.continue();
    });
    await page.goto(`/${locale}`, { waitUntil: "load" });
    await page.evaluate(() => document.fonts.ready);
    await page.waitForTimeout(2500);

    const shifts = await page.evaluate(() => (window as unknown as { __shifts: Shift[] }).__shifts);
    const total = shifts.reduce((sum, shift) => sum + shift.value, 0);
    expect(total, `CLS ${total.toFixed(3)}; shifts: ${JSON.stringify(shifts)}`).toBeLessThan(0.1);
  });
}
