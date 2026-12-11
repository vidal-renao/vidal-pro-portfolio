import { test, expect } from "@playwright/test";
import { CV_PALETTES, parseCvOptions } from "../../lib/cv/options";

test("defaults are the approved ones", () => {
  expect(parseCvOptions({}, "es")).toEqual({ variant: "fullstack", template: "ats", header: "auto", density: "normal", palette: "petrol", accent: undefined, photo: true, shape: "circle", border: "medium", borderColor: "white", photoTone: "color", photoFocus: "top", sections: ["profile","competencies","projects","experience","knowledge","education","certs","languages"], lang: "es", email: "outlook" });
});

test("valid values are kept", () => {
  const o = parseCvOptions({ variant: "general", template: "modern", header: "none", density: "compact", palette: "navy", accent: "#A1b2C3", photo: "0", shape: "rounded", border: "thin", borderColor: "#A1b2C3", photoTone: "mono", photoFocus: "center", sections: "experience,profile", lang: "de", email: "gmx" }, "es");
  expect(o).toEqual({ variant: "general", template: "modern", header: "none", density: "compact", palette: "navy", accent: "#A1b2C3", photo: false, shape: "rounded", border: "thin", borderColor: "#A1b2C3", photoTone: "mono", photoFocus: "center", sections: ["experience", "profile"], lang: "de", email: "gmx" });
});

test("invalid values fall back to safe defaults", () => {
  const o = parseCvOptions({ variant: "x", template: "../etc", header: "huge", density: "tiny", palette: "pink", accent: "red; background:url(x)", photo: "yes", shape: "star", border: "huge", borderColor: "red; x:y", photoTone: "sepia", photoFocus: "left", lang: "fr", email: "evil@x.com" }, "en");
  expect(o).toEqual({ variant: "fullstack", template: "ats", header: "auto", density: "normal", palette: "petrol", accent: undefined, photo: true, shape: "circle", border: "medium", borderColor: "white", photoTone: "color", photoFocus: "top", sections: ["profile","competencies","projects","experience","knowledge","education","certs","languages"], lang: "en", email: "outlook" });
});

test("an unknown fallback locale becomes English and there are 10 palettes", () => {
  expect(parseCvOptions({}, "fr").lang).toBe("en");
  expect(CV_PALETTES).toHaveLength(10);
});

test("old shape values still work as aliases", () => {
  expect(parseCvOptions({ shape: "rect" }, "en").shape).toBe("rounded");
  expect(parseCvOptions({ shape: "framed" }, "en").shape).toBe("square");
});

test("border colour accepts names and #RRGGBB only", () => {
  for (const name of ["accent", "white", "dark"]) expect(parseCvOptions({ borderColor: name }, "en").borderColor).toBe(name);
  expect(parseCvOptions({ borderColor: "#0A1B2C" }, "en").borderColor).toBe("#0A1B2C");
  for (const bad of ["0A1B2C", "#12345", "#12345g", "url(x)", "#fff"]) expect(parseCvOptions({ borderColor: bad }, "en").borderColor).toBe("white");
});

test("new templates, header and density are validated", () => {
  expect(parseCvOptions({ template: "classic", header: "band", density: "compact" }, "en")).toMatchObject({ template: "classic", header: "band", density: "compact" });
  expect(parseCvOptions({ template: "minimal" }, "en")).toMatchObject({ template: "minimal", header: "auto", density: "normal" });
  expect(parseCvOptions({ header: "x", density: "y" }, "en")).toMatchObject({ header: "auto", density: "normal" });
});
