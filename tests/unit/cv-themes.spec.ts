import { test, expect } from "@playwright/test";
import { CV_PALETTES } from "../../lib/cv/options";
import { contrastRatio, resolveTheme, themeCssVars } from "../../lib/cv/themes";

test("every palette keeps readable text on its accent and on white", () => {
  for (const id of CV_PALETTES) {
    const t = resolveTheme(id, undefined);
    expect(contrastRatio(t.accent, t.on), `${id} text on accent`).toBeGreaterThanOrEqual(4.5);
    expect(contrastRatio(t.ink, "#ffffff"), `${id} accent text on white`).toBeGreaterThanOrEqual(4.5);
  }
});

test("a custom accent overrides the palette and stays readable", () => {
  const light = resolveTheme("petrol", "#F2E94E");
  expect(light.accent.toLowerCase()).toBe("#f2e94e");
  expect(contrastRatio(light.accent, light.on)).toBeGreaterThanOrEqual(4.5);
  expect(contrastRatio(light.ink, "#ffffff")).toBeGreaterThanOrEqual(4.5);
  const dark = resolveTheme("petrol", "#101820");
  expect(contrastRatio(dark.accent, dark.on)).toBeGreaterThanOrEqual(4.5);
});

test("css variables only ever contain validated hex colours", () => {
  const css = themeCssVars(resolveTheme("navy", "#A1B2C3"));
  expect(css.match(/--cv-[a-z]+:#[0-9a-f]{6}/gi)).toHaveLength(6);
  expect(css).not.toMatch(/[<>"'(){}]/);
});

test("contrast ratio matches the WCAG reference values", () => {
  expect(contrastRatio("#000000", "#ffffff")).toBeCloseTo(21, 1);
  expect(contrastRatio("#777777", "#ffffff")).toBeCloseTo(4.48, 1);
});
