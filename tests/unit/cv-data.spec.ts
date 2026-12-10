import { test, expect } from "@playwright/test";
import { readFileSync } from "node:fs";
import { CV_LINKS, CV_PHONE, cvContactLines, cvLocation } from "../../lib/cv/cvData";

test("contact lines keep a stable order and use the central data", () => {
  const lines = cvContactLines({ locale: "en", email: "a@b.ch", residency: "EU citizen | Permit B" });
  expect(lines).toEqual(["Switzerland & Liechtenstein", CV_PHONE, "a@b.ch", CV_LINKS.linkedin, CV_LINKS.github, "EU citizen | Permit B"]);
});

test("the general profile adds the portfolio web link before LinkedIn", () => {
  const lines = cvContactLines({ locale: "de", email: "a@b.ch", residency: "EU-Bürger | Ausweis B", includeWeb: true });
  expect(lines.slice(2, 5)).toEqual(["a@b.ch", CV_LINKS.web, CV_LINKS.linkedin]);
  expect(lines[0]).toBe(cvLocation("de"));
});

test("an unknown locale falls back to English", () => {
  expect(cvLocation("fr")).toBe("Switzerland & Liechtenstein");
});

test("the phone number is defined in one place only", () => {
  for (const file of ["app/[locale]/print/page.tsx", "lib/cv/buildCvDocx.ts"]) {
    expect(readFileSync(file, "utf8"), file).not.toContain("+41 77");
  }
});
