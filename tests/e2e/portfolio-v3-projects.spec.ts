import { expect, test } from "@playwright/test";
import { PROJECTS } from "../../content/projects";
import en from "../../messages/en.json";
import de from "../../messages/de.json";
import es from "../../messages/es.json";

/** VE-PORTFOLIO-V3 T2: cambios en proyectos existentes (RF-PRJ-01, 03, 06, 07, 08, 09). */
const locales = ["en", "de", "es"] as const;
const messages = { en, de, es };
const bySlug = (slug: string) => PROJECTS.find((p) => p.slug === slug);

/** Repositories verified as public on 2026-12-09 (GitHub API). Private repos must never be linked (RF-PRJ-03). */
const PUBLIC_REPOS = new Set([
  "helpdesk-ai-ticket-system", "jobpilot-ai", "flowpilot-ai", "reservafacil", "invoice-auto",
  "waai-saas", "solarpilot", "aura-ai", "m365-enterprise-lab",
]);

test.describe("project data", () => {
  test("MatchPoint AI is not published", () => {
    expect(bySlug("matchpoint-ai")).toBeUndefined();
  });

  test("HelpDesk AI is a public demo and links its renamed public repository", () => {
    const project = bySlug("helpdesk-ai")!;
    expect(project.status).toBe("demo");
    expect(project.repo).toBe("https://github.com/vidal-renao/helpdesk-ai-ticket-system");
  });

  test("private repositories are not linked and public ones are", () => {
    expect(bySlug("dnamar")!.repo).toBeNull();
    expect(bySlug("jobpilot-ai")!.repo).toBe("https://github.com/vidal-renao/jobpilot-ai");
    expect(bySlug("flowpilot-ai")!.repo).toBe("https://github.com/vidal-renao/flowpilot-ai");
    for (const project of PROJECTS) {
      if (!project.repo) continue;
      const name = project.repo.replace("https://github.com/vidal-renao/", "");
      expect(PUBLIC_REPOS.has(name), `${project.slug} -> ${name}`).toBe(true);
    }
  });

  test("featured projects are HelpDesk AI, JobPilot AI and FlowPilot AI, listed first", () => {
    expect(PROJECTS.filter((p) => p.featured).map((p) => p.slug)).toEqual(["helpdesk-ai", "jobpilot-ai", "flowpilot-ai"]);
    expect(PROJECTS.slice(0, 3).map((p) => p.slug)).toEqual(["helpdesk-ai", "jobpilot-ai", "flowpilot-ai"]);
  });

  test("the rest follows the pillars: systems, software and AI, then client sites", () => {
    expect(PROJECTS.slice(3).map((p) => p.slug)).toEqual(["m365-lab", "invoice-auto", "waai", "aura-ai", "reservafacil", "solarpilot", "dnamar", "naturae"]);
  });
});

for (const locale of locales) {
  test(`${locale}: MatchPoint AI leaves no public text behind`, async ({ request }) => {
    expect(JSON.stringify(messages[locale])).not.toMatch(/match\s?point/i);
    const response = await request.get(`/${locale}/projects/matchpoint-ai`);
    expect(response.status()).toBe(404);
  });
}

test("sitemap and career profile no longer mention MatchPoint AI", async ({ request }) => {
  const sitemap = await (await request.get("/sitemap.xml")).text();
  expect(sitemap).not.toMatch(/matchpoint/i);
  const profile = await (await request.get("/api/career-profile")).text();
  expect(profile).not.toMatch(/match\s?point/i);
});
