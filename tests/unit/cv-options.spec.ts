import { test, expect } from "@playwright/test";
import { CV_PALETTES, parseCvOptions } from "../../lib/cv/options";

test("defaults are the approved ones", () => {
  expect(parseCvOptions({}, "es")).toEqual({ variant: "fullstack", template: "ats", palette: "petrol", accent: undefined, photo: true, shape: "circle", lang: "es", email: "outlook" });
});

test("valid values are kept", () => {
  const o = parseCvOptions({ variant: "general", template: "modern", palette: "navy", accent: "#A1b2C3", photo: "0", shape: "rect", lang: "de", email: "gmx" }, "es");
  expect(o).toEqual({ variant: "general", template: "modern", palette: "navy", accent: "#A1b2C3", photo: false, shape: "rect", lang: "de", email: "gmx" });
});

test("invalid values fall back to safe defaults", () => {
  const o = parseCvOptions({ variant: "x", template: "../etc", palette: "pink", accent: "red; background:url(x)", photo: "yes", shape: "star", lang: "fr", email: "evil@x.com" }, "en");
  expect(o).toEqual({ variant: "fullstack", template: "ats", palette: "petrol", accent: undefined, photo: true, shape: "circle", lang: "en", email: "outlook" });
});

test("an unknown fallback locale becomes English and there are 10 palettes", () => {
  expect(parseCvOptions({}, "fr").lang).toBe("en");
  expect(CV_PALETTES).toHaveLength(10);
});
