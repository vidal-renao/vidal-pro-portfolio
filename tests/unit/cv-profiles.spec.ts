import { test, expect } from "@playwright/test";
import { selectCerts, selectProjectSlugs, selectProjectGroups, selectRoles, type CvCert, type CvRole } from "../../lib/cv/profileContent";

const hl = (n: number) => Array.from({ length: n }, (_, i) => `h${i}`);
const role = (id: string, n = 14): CvRole => ({ id, title: id, company: "", location: "", period: "", highlights: hl(n) });
const ROLES = ["freelance-2025", "lutelco-2021", "nn-bank-2019", "nsc-2017", "sprinet-2016", "deinta-2013", "web-freelance-2016", "other-1"].map((id) => role(id));

test("general shows every role that either profile shows in full, with the union of its bullets", () => {
  const g = selectRoles(ROLES, "general");
  const s = selectRoles(ROLES, "systems");
  const f = selectRoles(ROLES, "fullstack");
  const expectedIds = new Set([...s.full, ...f.full].map((r) => r.id));
  expect(new Set(g.full.map((r) => r.id))).toEqual(expectedIds);
  const free = g.full.find((r) => r.id === "freelance-2025");
  expect(free?.highlights).toEqual(["h0", "h1", "h2", "h3", "h5"]);
  expect(g.other.map((r) => r.id)).toEqual(["other-1"]);
});

test("general never drops a role: full and condensed together equal the input", () => {
  const g = selectRoles(ROLES, "general");
  expect(g.full.length + g.other.length).toBe(ROLES.length);
});

test("general lists the certifications of both profiles without duplicates", () => {
  const certs: CvCert[] = ["ccna-training", "big-school-agent-programming", "big-school-zero-to-agents", "big-school-zero-to-production", "de-ecap-b2", "x"].map((id) => ({ id, title: id, detail: "" }));
  const ids = selectCerts(certs, "general").map((c) => c.id);
  expect(ids).toEqual(["ccna-training", "big-school-agent-programming", "big-school-zero-to-agents", "big-school-zero-to-production", "de-ecap-b2"]);
});

test("general groups its projects under systems and AI without duplicates", () => {
  const groups = selectProjectGroups("general");
  expect(groups.map((g) => g.id)).toEqual(["systems", "ai"]);
  expect(groups[0].slugs).toEqual(["m365-lab", "helpdesk-ai"]);
  expect(groups[1].slugs).toEqual(["jobpilot-ai", "flowpilot-ai", "invoice-auto", "aura-ai"]);
  const all = groups.flatMap((g) => [...g.slugs]);
  expect(new Set(all).size).toBe(all.length);
});

test("systems profile lists only systems projects; fullstack keeps the AI ones", () => {
  expect(selectProjectSlugs("systems")).toEqual(["m365-lab", "helpdesk-ai"]);
  expect(selectProjectSlugs("fullstack")).not.toContain("m365-lab");
});
