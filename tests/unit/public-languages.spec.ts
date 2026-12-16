import { readFileSync } from "node:fs";
import { join } from "node:path";
import { test, expect } from "@playwright/test";
import { PUBLIC_LANGUAGE_IDS, publicLanguages } from "../../lib/public-languages";

const read = (locale: string) => JSON.parse(readFileSync(join(__dirname, "../../messages", `${locale}.json`), "utf8"));

test("the public page lists only German, English and Spanish, in that order, without levels", () => {
  const all = [
    { id: "es", lang: "Spanish", level: "Mother tongue" }, { id: "en", lang: "English", level: "C1" }, { id: "de", lang: "German", level: "B2" },
    { id: "fr", lang: "French", level: "A2" }, { id: "it", lang: "Italian", level: "x" }, { id: "pt", lang: "Portuguese", level: "x" },
  ];
  const shown = publicLanguages(all);
  expect(PUBLIC_LANGUAGE_IDS).toEqual(["de", "en", "es"]);
  expect(shown.map((l) => l.id)).toEqual(["de", "en", "es"]);
  expect(publicLanguages([{ id: "es", lang: "Spanish" }])).toEqual([{ id: "es", lang: "Spanish" }]);
});

for (const locale of ["en", "de", "es"]) {
  test(`${locale}: levels stay in the CV data, but not in the public credential`, () => {
    const m = read(locale);
    const levels = Object.fromEntries(m.cv.languages.map((l: { id: string; level: string }) => [l.id, l.level]));
    expect(levels.en).toMatch(/C1/);
    expect(levels.de).toMatch(/B2/);
    expect(m.cv.certs.find((c: { id: string }) => c.id === "de-ecap-b2").title).toMatch(/B2\.1\/B2\.2/);
    expect(m.certifications.german_course_title).not.toMatch(/\bB[12]\b|B2\.1|B2\.2|C1/);
  });
}
