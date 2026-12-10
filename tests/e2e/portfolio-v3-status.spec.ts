import { expect, test } from "@playwright/test";
import { countsAsProject, isCreativeWork, type Project } from "../../content/projects";
import en from "../../messages/en.json";
import de from "../../messages/de.json";
import es from "../../messages/es.json";

/** VE-PORTFOLIO-V3 T1: estado "in-development" (RF-PRJ-04, RF-SEO-02). */
const messages = { en, de, es };
const locales = ["en", "de", "es"] as const;

const base: Project = {
  slug: "sample", categories: ["saas"], status: "demo", stack: ["Next.js"],
  url: "https://example.com", repo: null, image: null,
};

test.describe("project status model", () => {
  test("in-development is a CreativeWork and does not count as a published project", () => {
    const project = { ...base, status: "in-development" } as Project;
    expect(isCreativeWork(project)).toBe(true);
    expect(countsAsProject(project)).toBe(false);
  });

  test("lab stays a CreativeWork and does not count as a published project", () => {
    const project = { ...base, status: "lab" } as Project;
    expect(isCreativeWork(project)).toBe(true);
    expect(countsAsProject(project)).toBe(false);
  });

  test("client projects are CreativeWork and count", () => {
    const project = { ...base, status: "production", categories: ["client"] } as Project;
    expect(isCreativeWork(project)).toBe(true);
    expect(countsAsProject(project)).toBe(true);
  });

  test("demo, staging and production apps are SoftwareApplication and count", () => {
    for (const status of ["demo", "staging", "production"] as const) {
      const project = { ...base, status };
      expect(isCreativeWork(project), status).toBe(false);
      expect(countsAsProject(project), status).toBe(true);
    }
  });
});

for (const locale of locales) {
  test(`${locale}: in-development has a localized status label and an open-link label`, () => {
    const ui = messages[locale].ui as unknown as {
      projects: { status: Record<string, string> };
      projectDetail: { open: Record<string, string> };
    };
    const status = ui.projects.status["in-development"];
    const open = ui.projectDetail.open["in-development"];
    for (const value of [status, open]) {
      expect(value, locale).toBeTruthy();
      expect(value).not.toMatch(/^[a-z]+(\.[A-Za-z-]+)+$/);
    }
    expect(status.length).toBeGreaterThan(3);
  });
}
