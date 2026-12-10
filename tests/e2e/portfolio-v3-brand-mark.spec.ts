import { expect, test } from "@playwright/test";
import { readFileSync } from "node:fs";
import { join } from "node:path";

/** VE-PORTFOLIO-V3 T8: refined VE mark (RF-BRD-01, RF-BRD-02). Geometry is checked, not just present. */
type Point = [number, number];
const root = process.cwd();

function pathData(file: string): string[] {
  return [...readFileSync(join(root, file), "utf8").matchAll(/<path d="([^"]+)"/g)].map((match) => match[1]);
}

/** Absolute polygons only ("M x y L x y ... Z"), so the geometry can be read without a path library. */
function polygon(d: string): Point[] {
  expect(d, "path must use absolute M/L/Z commands").toMatch(/^M[\d.\s-]+(L[\d.\s-]+)+Z$/);
  return [...d.matchAll(/[ML]\s*(-?[\d.]+)\s+(-?[\d.]+)/g)].map((m) => [Number(m[1]), Number(m[2])] as Point);
}

const brandMark = pathData("components/ui/BrandMark.tsx");
const iconSvg = pathData("public/icons/ve-mark.svg");

test.describe("mark geometry", () => {
  test("component and favicon SVG draw the same four shapes", () => {
    expect(brandMark).toHaveLength(4);
    expect(iconSvg).toEqual(brandMark);
  });

  const [v, ...bars] = brandMark.map((d) => { try { return polygon(d); } catch { return []; } });
  const slant = (a: Point, b: Point) => (a[0] - b[0]) / (b[1] - a[1]);
  const innerEdgeX = (y: number) => 52 + ((54 - y) * 30) / 47;   // inner edge of the V's right arm (the E's stem)

  test("every E bar leans at the same angle as the V's right arm", () => {
    expect(bars).toHaveLength(3);
    for (const bar of bars) {
      expect(slant(bar[1], bar[2])).toBeCloseTo(0.64, 1);
    }
    expect(slant(bars[0][0], bars[0][3])).toBeCloseTo(0.64, 1);
    expect(slant(bars[1][0], bars[1][3])).toBeCloseTo(0.64, 1);
  });

  test("the top and middle bars start flush with the stem, with no ledge or spur", () => {
    for (const bar of [bars[0], bars[1]]) {
      expect(Math.abs(bar[0][0] - innerEdgeX(bar[0][1]))).toBeLessThan(0.3);
      expect(Math.abs(bar[3][0] - innerEdgeX(bar[3][1]))).toBeLessThan(0.3);
    }
  });

  test("the bottom bar does not poke out of the V and the V has no loose tip", () => {
    const apex = v[v.length - 1];
    const leftOuter = (y: number) => v[0][0] + ((y - v[0][1]) * (apex[0] - v[0][0])) / (apex[1] - v[0][1]);
    for (const [x, y] of bars[2]) expect(x).toBeGreaterThanOrEqual(leftOuter(y) - 0.15);
    expect(Math.max(...v.map(([, y]) => y))).toBe(Math.max(...bars[2].map(([, y]) => y)));
  });
});

test.describe("mark in the page", () => {
  test("header and footer render the same four shapes", async ({ page }) => {
    await page.goto("/en");
    const marks = page.locator("svg.ve-brand-mark");
    expect(await marks.count()).toBeGreaterThanOrEqual(2);
    for (let index = 0; index < (await marks.count()); index += 1) {
      const shapes = await marks.nth(index).locator("path").evaluateAll((nodes) => nodes.map((n) => n.getAttribute("d")));
      expect(shapes).toEqual(brandMark);
    }
  });

  test("PNG icons carry the brand tile, not the former portrait", async ({ page }) => {
    await page.goto("/en");
    const icons = [["/icons/favicon-32.png", 32], ["/icons/icon-192.png", 192], ["/icons/apple-touch-icon.png", 180]] as const;
    for (const [url, size] of icons) {
      const probe = await page.evaluate(async ([src]) => {
        const bitmap = await createImageBitmap(await (await fetch(src)).blob());
        const canvas = new OffscreenCanvas(bitmap.width, bitmap.height);
        const context = canvas.getContext("2d")!;
        context.drawImage(bitmap, 0, 0);
        const corner = context.getImageData(1, 1, 1, 1).data;
        return { width: bitmap.width, height: bitmap.height, corner: [corner[0], corner[1], corner[2]] };
      }, [url]);
      expect(probe.width, url).toBe(size);
      expect(probe.height, url).toBe(size);
      // Brand tile is #080E1C; the portrait it replaced has light, warm corners.
      expect(Math.max(...probe.corner), url).toBeLessThan(40);
    }
  });
});
