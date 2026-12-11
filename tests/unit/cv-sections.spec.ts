import { test, expect } from "@playwright/test";
import { CV_DEFAULT_SECTIONS, insertSection, isDefaultSections, isLastContent, mainSections, moveSection, parseSections, sidebarSections } from "../../lib/cv/sections";
import { parseCvOptions } from "../../lib/cv/options";

test("missing, empty or invalid sections fall back to the default order", () => {
  expect(parseSections(undefined)).toEqual([...CV_DEFAULT_SECTIONS]);
  expect(parseSections(["experience", "profile"])).toEqual([...CV_DEFAULT_SECTIONS]);
  expect(parseSections("")).toEqual([...CV_DEFAULT_SECTIONS]);
  expect(parseSections("foo,bar")).toEqual([...CV_DEFAULT_SECTIONS]);
});

test("order is kept; unknown ids and duplicates are dropped", () => {
  expect(parseSections("experience,<script>,profile,experience, languages")).toEqual(["experience", "profile", "languages"]);
});

test("a CV always keeps a content section (profile or experience)", () => {
  expect(parseSections("languages,knowledge")).toEqual([...CV_DEFAULT_SECTIONS]);
  expect(parseSections("projects,experience")).toEqual(["projects", "experience"]);
});

test("isLastContent protects the final profile/experience", () => {
  expect(isLastContent(["profile", "experience"], "profile")).toBe(false);
  expect(isLastContent(["profile", "languages"], "profile")).toBe(true);
  expect(isLastContent(["profile", "languages"], "languages")).toBe(false);
});

test("move and re-insert keep a sensible order", () => {
  expect(moveSection(["profile", "projects", "experience"], "experience", -1)).toEqual(["profile", "experience", "projects"]);
  expect(moveSection(["profile", "experience"], "profile", -1)).toEqual(["profile", "experience"]);
  expect(insertSection(["profile", "experience", "languages"], "projects")).toEqual(["profile", "projects", "experience", "languages"]);
  expect(insertSection(["profile"], "languages")).toEqual(["profile", "languages"]);
  expect(isDefaultSections(parseSections(undefined))).toBe(true);
});

test("modern: order applies to the main column, the sidebar only switches on/off", () => {
  const s = parseSections("experience,languages,profile,knowledge");
  expect(mainSections(s, true)).toEqual(["experience", "profile"]);
  expect(sidebarSections(s)).toEqual(["knowledge", "languages"]);
  expect(mainSections(s, false)).toEqual(s);
});

test("parseCvOptions carries sections", () => {
  expect(parseCvOptions({ sections: "experience,profile" }, "en").sections).toEqual(["experience", "profile"]);
  expect(parseCvOptions({}, "en").sections).toEqual([...CV_DEFAULT_SECTIONS]);
});
