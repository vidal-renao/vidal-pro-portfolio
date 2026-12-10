import { test, expect } from "@playwright/test";
import { selectCerts, selectProjectSlugs, selectRoles, type CvCert, type CvRole } from "../../lib/cv/profileContent";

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

test("general lists 3 to 4 key projects", () => {
  const n = selectProjectSlugs("general").length;
  expect(n).toBeGreaterThanOrEqual(3);
  expect(n).toBeLessThanOrEqual(4);
});
