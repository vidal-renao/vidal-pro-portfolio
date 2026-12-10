/**
 * Profile-exclusive CV content, shared by the print view (PDF) and the DOCX builder.
 * Each CV variant shows its relevant roles in full and condenses the rest into one line.
 * Highlight indices refer to `experience.roles[].highlights`, which keep the same order in DE/EN/ES.
 */
export type CvVariant = "fullstack" | "systems" | "general";

export interface CvRole {
  id: string;
  title: string;
  company: string;
  location: string;
  period: string;
  highlights: string[];
}

export interface CvCert {
  id: string;
  title: string;
  detail: string;
}

/** "all" = every highlight; number[] = only those indices; number = the first N highlights. */
type HighlightRule = "all" | number[] | number;

export interface CvKnowledge {
  area: string;
  detail: string;
  pillar?: "software" | "systems";
}

interface VariantPlan {
  full: Record<string, HighlightRule>;
  certIds: readonly string[] | "all";
  /** Indices into the variant's `competencies` list (same order in DE/EN/ES). */
  competencies: readonly number[] | "all";
  /** Portfolio project slugs (content/projects.ts) listed in the CV's Projects section, in order. */
  projects: readonly string[];
}

const PLANS: Record<Exclude<CvVariant, "general">, VariantPlan> = {
  systems: {
    full: {
      // Own projects: only the Microsoft 365 / hybrid identity labs belong to the systems CV.
      "freelance-2025": [2, 5],
      // Most relevant bullets first; repeated SLA/ticket lines dropped to keep the CV at two pages.
      "lutelco-2021": [0, 3, 5, 8],
      "nn-bank-2019": [0, 1, 4],
      "nsc-2017": [0, 2, 11, 12],
      "sprinet-2016": [4, 5],
      "deinta-2013": [0, 4],
    },
    certIds: ["ccna-training", "de-ecap-b2"],
    competencies: "all",
    // Only systems projects here; AI/automation projects stay in the fullstack and general profiles.
    projects: ["m365-lab", "helpdesk-ai"],
  },
  fullstack: {
    full: {
      // Own projects: the software/SaaS bullets; the portfolio list (index 4) is replaced by the Projects section.
      "freelance-2025": [0, 1, 3],
      "web-freelance-2016": "all",
    },
    certIds: ["big-school-agent-programming", "big-school-zero-to-agents", "big-school-zero-to-production", "de-ecap-b2"],
    // Web, AI automation, backend, cloud delivery and trilingual client work; systems skills stay in the systems CV.
    competencies: [0, 1, 2, 6, 7],
    projects: ["helpdesk-ai", "jobpilot-ai", "flowpilot-ai", "invoice-auto", "aura-ai"],
  },
};

/**
 * General profile, condensed to fit two pages: the four most relevant roles in full with a short,
 * explicit bullet selection (the other roles become one line each), both certification sets, and
 * a hand-picked subset of competencies and knowledge rows from each profile's own lists.
 */
const GENERAL_PLAN: VariantPlan = {
  full: {
    "freelance-2025": [0, 1, 2, 5],
    "lutelco-2021": [0, 3, 5, 8],
    "nn-bank-2019": [0, 1],
    "nsc-2017": [0, 2],
  },
  certIds: [...new Set([...(PLANS.systems.certIds as readonly string[]), ...(PLANS.fullstack.certIds as readonly string[])])],
  competencies: "all",
  projects: [...new Set([...PLANS.systems.projects, ...PLANS.fullstack.projects])],
};

/** Indices into each profile's own (same-order in DE/EN/ES) competency and knowledge lists. */
const GENERAL_PICKS = {
  competencies: { fullstack: [0, 1, 2, 6], systems: [4, 5, 6, 8] },
  knowledge: { fullstack: [0, 1, 2, 5], systems: [1, 2, 3] },
} as const;

function picked<T>(items: T[], indices: readonly number[]): T[] {
  return indices.map((i) => items[i]).filter((x): x is T => x !== undefined);
}

/** General competencies: four software + four systems entries. */
export function selectGeneralCompetencies(fullstack: string[], systems: string[]): string[] {
  const c = GENERAL_PICKS.competencies;
  return [...picked(fullstack, c.fullstack), ...picked(systems, c.systems)];
}

/** General knowledge rows: software rows first, then systems rows. */
export function selectGeneralKnowledge(fullstack: CvKnowledge[], systems: CvKnowledge[]): CvKnowledge[] {
  const k = GENERAL_PICKS.knowledge;
  return [...picked(fullstack, k.fullstack), ...picked(systems, k.systems)];
}

export type CvProjectGroupId = "systems" | "ai";
export interface CvProjectGroupPlan {
  /** null = a single ungrouped list (fullstack and systems profiles). */
  id: CvProjectGroupId | null;
  slugs: readonly string[];
}

/** Projects for the CV; the general profile groups them under Systems and AI & automation. */
export function selectProjectGroups(variant: CvVariant): CvProjectGroupPlan[] {
  if (variant !== "general") return planFor(variant).projects.length > 0 ? [{ id: null, slugs: planFor(variant).projects }] : [];
  const systems = PLANS.systems.projects;
  const ai = GENERAL_PLAN.projects.filter((slug) => !systems.includes(slug));
  return [
    { id: "systems", slugs: systems },
    { id: "ai", slugs: ai },
  ];
}

function planFor(variant: CvVariant): VariantPlan {
  return variant === "general" ? GENERAL_PLAN : PLANS[variant];
}

export function selectProjectSlugs(variant: CvVariant): readonly string[] {
  return planFor(variant).projects;
}

export function selectCompetencies(competencies: string[], variant: CvVariant): string[] {
  const indices = planFor(variant).competencies;
  return indices === "all" ? competencies : indices.map((i) => competencies[i]).filter((c): c is string => Boolean(c));
}

/** Fullstack CV keeps only software-pillar areas; the systems list has no pillar tags and is kept whole. */
export function selectKnowledge(knowledge: CvKnowledge[], variant: CvVariant): CvKnowledge[] {
  return variant === "fullstack" ? knowledge.filter((k) => k.pillar !== "systems") : knowledge;
}

function pick(highlights: string[], rule: HighlightRule): string[] {
  if (rule === "all") return highlights;
  if (typeof rule === "number") return highlights.slice(0, rule);
  return rule.map((i) => highlights[i]).filter((h): h is string => Boolean(h));
}

export function selectRoles(roles: CvRole[], variant: CvVariant): { full: CvRole[]; other: CvRole[] } {
  const plan = planFor(variant).full;
  const full: CvRole[] = [];
  const other: CvRole[] = [];
  for (const role of roles) {
    const rule = plan[role.id];
    if (rule === undefined) other.push(role);
    else full.push({ ...role, highlights: pick(role.highlights, rule) });
  }
  return { full, other };
}

export function selectCerts(certs: CvCert[], variant: CvVariant): CvCert[] {
  const ids = planFor(variant).certIds;
  return ids === "all" ? certs : certs.filter((c) => ids.includes(c.id));
}

/** One-line summary of a condensed role: "Title · Company (period)". */
export function otherRoleLine(role: CvRole): string {
  const head = [role.title, role.company].filter(Boolean).join(" · ");
  return `${head} (${role.period})`;
}

export { cvLocation } from "./cvData";
